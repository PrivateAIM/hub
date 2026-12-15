/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { MigrationGenerateConnection } from './types.ts';

const DIALECTS = [
    {
        type: 'postgres',
        env: 'MIGRATION_POSTGRES_URL',
        protocols: ['postgres:', 'postgresql:'],
        port: 5432,
        example: 'postgres://postgres:start123@localhost:5432/migrations',
    },
    {
        type: 'mysql',
        env: 'MIGRATION_MYSQL_URL',
        protocols: ['mysql:'],
        port: 3306,
        example: 'mysql://root:start123@localhost:3306/migrations',
    },
] as const;

/**
 * Read the servers `migration generate` works on from
 * `MIGRATION_POSTGRES_URL` and `MIGRATION_MYSQL_URL`. The command drops and
 * recreates the database the URL names, so there is no default: a missing
 * or malformed URL throws before any server is contacted.
 */
export function readMigrationGenerateConnections(
    env: Record<string, string | undefined> = process.env,
): MigrationGenerateConnection[] {
    const connections: MigrationGenerateConnection[] = [];
    const missing: string[] = [];

    for (const dialect of DIALECTS) {
        const value = env[dialect.env];

        if (!value) {
            missing.push(`${dialect.env}=${dialect.example}`);

            continue;
        }

        let url: URL;

        try {
            url = new URL(value);
        } catch {
            throw new Error(`${dialect.env} is not a valid URL.`);
        }

        if (!(dialect.protocols as readonly string[]).includes(url.protocol)) {
            throw new Error(`${dialect.env} must use ${dialect.protocols.join(' or ')}, not ${url.protocol}`);
        }

        // An empty host would let the driver fall back to PGHOST or localhost.
        if (!url.hostname) {
            throw new Error(`${dialect.env} must name the server host, for example ${dialect.example}`);
        }

        const database = decodeURIComponent(url.pathname.replace(/^\//, ''));

        if (!database || database.includes('/')) {
            throw new Error(`${dialect.env} must name the database to drop and recreate in its path.`);
        }

        connections.push({
            type: dialect.type,
            // URL keeps the brackets of an IPv6 literal; the drivers expect it bare.
            host: url.hostname.replace(/^\[(.*)\]$/, '$1'),
            port: url.port ? Number(url.port) : dialect.port,
            username: decodeURIComponent(url.username),
            password: decodeURIComponent(url.password),
            database,
            // A local MySQL reached without TLS: mysql2 fetches the server's
            // RSA key (caching_sha2_password) only when allowed. The command
            // drops this database anyway, so it never targets a shared server.
            ...(dialect.type === 'mysql' ? { extra: { allowPublicKeyRetrieval: true } } : {}),
        });
    }

    if (missing.length > 0) {
        throw new Error(
            'migration generate drops and recreates a database on each server it is given, ' +
            `so it needs them named explicitly. For the repository's docker-compose services, set:\n  ${missing.join('\n  ')}`,
        );
    }

    return connections;
}
