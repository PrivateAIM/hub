/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { createRequire } from 'node:module';
import type { StartedNetwork, StartedTestContainer } from 'testcontainers';
import { GenericContainer, Network, Wait } from 'testcontainers';
import { buildAuthupProvisioningModule } from './provisioning.ts';
import type { AuthupProvisioningOptions, DatabaseConnection } from './types.ts';

/**
 * Tag the Authup container with the **installed** `@authup/core-kit` version,
 * so the server under test always matches the client libraries hub compiles
 * against.
 *
 * An untagged image resolves to `latest`, and testcontainers reuses a locally
 * cached image rather than re-pulling it. A bump of `@authup/*` therefore left
 * the suite running against whatever Authup happened to be on the machine —
 * green, while never exercising the version being shipped. `AUTHUP_IMAGE_TAG`
 * overrides the derived tag when a specific image needs to be pinned.
 */
function resolveAuthupImage(): string {
    if (process.env.AUTHUP_IMAGE_TAG) {
        return `authup/authup:${process.env.AUTHUP_IMAGE_TAG}`;
    }

    const require = createRequire(import.meta.url);
    const { version } = require('@authup/core-kit/package.json');

    return `authup/authup:${version}`;
}

const AUTHUP_IMAGE = resolveAuthupImage();
const AUTHUP_PORT = 3000;

/**
 * Authup's provisioning directory, pinned EXPLICITLY rather than inherited
 * from the image default.
 *
 * `1.0.0-beta.63` moved the writable directory from `/usr/src/app/writable`
 * to `/var/lib/authup`. `1.0.0-beta.64`'s FHS image layout then retired
 * `WRITABLE_DIRECTORY_PATH` entirely and split it in two: `LOG_DIRECTORY_PATH`
 * (what the process writes) and `PROVISIONING_DIRECTORY_PATH` (what it only
 * reads), defaulting to `/var/log/authup` and `/etc/authup/provisioning`. The
 * new key also names the provisioning directory itself rather than a parent
 * that gets a `provisioning` subdirectory appended.
 *
 * Because a provisioning file mounted at an unread path is simply never
 * loaded, the container still starts and reports healthy either way — the
 * only symptom is every hub permission failing to resolve much later, as
 * `The evaluation of permissions <name> failed`, since the built-in `admin`
 * role's `globalPermissions: ['*']` then expands over Authup's own
 * permissions alone.
 *
 * Setting the variable here makes the mount target and the server agree by
 * construction, so a future change to the image default cannot silently
 * un-provision the suites again.
 */
const AUTHUP_PROVISIONING_DIRECTORY = '/etc/authup/provisioning';
const AUTHUP_PROVISIONING_TARGET = `${AUTHUP_PROVISIONING_DIRECTORY}/hub.mjs`;

const POSTGRES_IMAGE = 'postgres:18';
const POSTGRES_PORT = 5432;

const MYSQL_IMAGE = 'mysql:9';
const MYSQL_PORT = 3306;

const DATABASE_PASSWORD = 'start123';
const HUB_DATABASE = 'app';

// Alias + database name for Authup's own database container, reached by the
// Authup container over the shared network.
const AUTHUP_DATABASE_ALIAS = 'database';
const AUTHUP_DATABASE_NAME = 'authup';

const STARTUP_TIMEOUT = 180_000;

/**
 * How many trailing Authup log lines a failed start reports. A startup timeout
 * from the wait strategy says only that `/readyz` never answered 200 (it does
 * once Authup's database answers); the container's own
 * output (a crashed migration, an unreachable database) is the cause, and it is
 * gone once testcontainers removes the container.
 */
const AUTHUP_LOG_TAIL = 80;

/**
 * Containers started during global setup, stopped in {@link stopTestContainers}.
 */
const containers: StartedTestContainer[] = [];

/**
 * Networks started during global setup, stopped in {@link stopTestContainers}.
 */
const networks: StartedNetwork[] = [];

/**
 * Start Authup's own database (matching hub's engine) on the given network,
 * reachable from the Authup container at {@link AUTHUP_DATABASE_ALIAS}. The
 * database is internal to the network — no host port is published — so Authup
 * reaches it by container alias, which works identically locally and in CI.
 * Returns the `DB_*` environment for the Authup container.
 */
async function startAuthupDatabaseContainer(
    type: string,
    network: StartedNetwork,
): Promise<Record<string, string>> {
    if (type === 'mysql') {
        const container = await new GenericContainer(MYSQL_IMAGE)
            .withNetwork(network)
            .withNetworkAliases(AUTHUP_DATABASE_ALIAS)
            .withEnvironment({
                MYSQL_ROOT_PASSWORD: DATABASE_PASSWORD,
                MYSQL_DATABASE: AUTHUP_DATABASE_NAME,
            })
            // Only the final server listens on 3306. The image's temporary init
            // server (socket only, `port: 0`) already logs "ready for
            // connections" TWICE — the X Plugin line and the mysqld line — so
            // counting bare matches resolved before the restart, and an Authup
            // that connected in that gap exited for good (it does not retry),
            // leaving the HTTP wait to time out after STARTUP_TIMEOUT.
            .withWaitStrategy(Wait.forLogMessage(/mysqld: ready for connections.*port: 3306\s/))
            .withStartupTimeout(STARTUP_TIMEOUT)
            .start();

        containers.push(container);

        return {
            DB_TYPE: 'mysql',
            DB_HOST: AUTHUP_DATABASE_ALIAS,
            DB_PORT: String(MYSQL_PORT),
            DB_USERNAME: 'root',
            DB_PASSWORD: DATABASE_PASSWORD,
            DB_DATABASE: AUTHUP_DATABASE_NAME,
            // The container network carries no TLS, and Authup's MySQL driver
            // fetches the server's RSA key (caching_sha2_password) only when
            // allowed. Read only together with DB_TYPE.
            DB_DRIVER_EXTRA: JSON.stringify({ allowPublicKeyRetrieval: true }),
        };
    }

    const container = await new GenericContainer(POSTGRES_IMAGE)
        .withNetwork(network)
        .withNetworkAliases(AUTHUP_DATABASE_ALIAS)
        .withEnvironment({
            POSTGRES_PASSWORD: DATABASE_PASSWORD,
            POSTGRES_DB: AUTHUP_DATABASE_NAME,
        })
        .withWaitStrategy(
            Wait.forLogMessage(/database system is ready to accept connections/, 2),
        )
        .withStartupTimeout(STARTUP_TIMEOUT)
        .start();

    containers.push(container);

    return {
        DB_TYPE: 'postgres',
        DB_HOST: AUTHUP_DATABASE_ALIAS,
        DB_PORT: String(POSTGRES_PORT),
        DB_USERNAME: 'postgres',
        DB_PASSWORD: DATABASE_PASSWORD,
        DB_DATABASE: AUTHUP_DATABASE_NAME,
    };
}

/**
 * Start an Authup instance provisioned with the given permission names. It ships
 * with the `system` client and the default `admin`/`start123` master-realm user —
 * matching the credentials the test HTTP clients authenticate with.
 *
 * `databaseEnv` (see {@link resolveAuthupDatabaseEnv}) selects the engine. For an
 * external engine (`mysql`/`postgres`) Authup gets its own database container on a
 * shared network and reaches it by container alias — plain container-to-container
 * networking that is reliable both locally and in CI, unlike reaching a
 * host-published database across the container boundary. SQLite runs
 * self-contained inside the Authup container.
 */
export async function startAuthupContainer(
    permissionNames: string[],
    databaseEnv: Record<string, string>,
    options: AuthupProvisioningOptions = {},
): Promise<string> {
    let builder = new GenericContainer(AUTHUP_IMAGE).withExposedPorts(AUTHUP_PORT);
    let resolvedDatabaseEnv = databaseEnv;

    if (databaseEnv.DB_TYPE !== 'better-sqlite3') {
        const network = await new Network().start();

        networks.push(network);

        resolvedDatabaseEnv = await startAuthupDatabaseContainer(databaseEnv.DB_TYPE, network);
        builder = builder.withNetwork(network);
    }

    const logs: string[] = [];

    builder = builder.withLogConsumer((stream) => {
        stream.on('data', (line: Buffer | string) => {
            logs.push(`${line}`.trimEnd());

            if (logs.length > AUTHUP_LOG_TAIL) {
                logs.shift();
            }
        });
    });

    let container: StartedTestContainer;

    try {
        container = await builder
            .withEnvironment({
                NODE_ENV: 'development',
                PROVISIONING_DIRECTORY_PATH: AUTHUP_PROVISIONING_DIRECTORY,
                CLIENT_SYSTEM_ENABLED: 'true',
                CLIENT_SYSTEM_SECRET: 'start123',
                CLIENT_SYSTEM_SECRET_RESET: 'true',
                USER_ADMIN_PASSWORD: 'start123',
                USER_ADMIN_PASSWORD_RESET: 'true',
                ...resolvedDatabaseEnv,
            })
            .withCopyContentToContainer([
                {
                    content: buildAuthupProvisioningModule(permissionNames, options),
                    target: AUTHUP_PROVISIONING_TARGET,
                },
            ])
            .withWaitStrategy(Wait.forHttp('/readyz', AUTHUP_PORT).forStatusCode(200))
            .withStartupTimeout(STARTUP_TIMEOUT)
            .start();
    } catch (e) {
        const message = Error.isError(e) ? e.message : String(e);
        throw new Error(
            `The Authup container (${AUTHUP_IMAGE}) did not become ready: ${message}\n` +
            `--- last ${logs.length} Authup log lines ---\n${logs.join('\n')}`,
            { cause: e },
        );
    }

    containers.push(container);

    return `http://${container.getHost()}:${container.getMappedPort(AUTHUP_PORT)}/`;
}

/**
 * Start a PostgreSQL instance for hub and return its (host-published) connection
 * details.
 */
export async function startPostgresContainer(): Promise<DatabaseConnection> {
    const container = await new GenericContainer(POSTGRES_IMAGE)
        .withExposedPorts(POSTGRES_PORT)
        .withEnvironment({
            POSTGRES_PASSWORD: DATABASE_PASSWORD,
            POSTGRES_DB: HUB_DATABASE,
        })
        .withWaitStrategy(
            Wait.forLogMessage(/database system is ready to accept connections/, 2),
        )
        .withStartupTimeout(STARTUP_TIMEOUT)
        .start();

    containers.push(container);

    return {
        type: 'postgres',
        host: container.getHost(),
        port: container.getMappedPort(POSTGRES_PORT),
        username: 'postgres',
        password: DATABASE_PASSWORD,
        database: HUB_DATABASE,
    };
}

/**
 * Stop every container and network started during global setup.
 */
export async function stopTestContainers(): Promise<void> {
    await Promise.all(containers.map((container) => container.stop()));
    containers.length = 0;

    await Promise.all(networks.map((network) => network.stop()));
    networks.length = 0;
}
