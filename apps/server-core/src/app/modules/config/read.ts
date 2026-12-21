/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { isBoolTrue } from '@privateaim/kit';
import { EnvironmentName, canonicalizeTrustProxy, readIntStrict } from '@privateaim/server-kit';
import type { IEnvix } from 'envix';
import { envix, oneOf } from 'envix';
import { ConfigDefaults, EnvironmentInputKey } from './constants.ts';
import type { TrustProxy } from '@privateaim/server-kit';
import type { Config } from './types.ts';

/**
 * Read the configuration from `env`, the runtime environment by default.
 */
export function readConfigFromEnv(env: IEnvix = envix): Partial<Config> {
    const port = readIntStrict(EnvironmentInputKey.PORT, ConfigDefaults.PORT, env);

    const config: Partial<Config> = {
        env: env.read(EnvironmentInputKey.ENV, { default: EnvironmentName.DEVELOPMENT }) as `${EnvironmentName}`,
        port,

        realm: env.read(EnvironmentInputKey.REALM, { default: ConfigDefaults.REALM }),

        clientId: env.read(EnvironmentInputKey.CLIENT_ID, { default: ConfigDefaults.CLIENT_ID }),
        clientSecret: env.read(EnvironmentInputKey.CLIENT_SECRET, { default: ConfigDefaults.CLIENT_SECRET }),

        harborURL: env.read(EnvironmentInputKey.HARBOR_URL),

        authupURL: env.read(EnvironmentInputKey.AUTHUP_URL),
        telemetryURL: env.read(EnvironmentInputKey.TELEMETRY_URL),
        publicURL: env.read(EnvironmentInputKey.PUBLIC_URL, { default: `http://127.0.0.1:${port}/` }),

        trustProxy: readTrustProxy(env, EnvironmentInputKey.TRUST_PROXY),
        shutdownDelay: readIntStrict(EnvironmentInputKey.SHUTDOWN_DELAY, undefined, env),

        masterImagesOwner: env.read(EnvironmentInputKey.MASTER_IMAGES_OWNER, { default: ConfigDefaults.MASTER_IMAGES_OWNER }),
        masterImagesRepository: env.read(EnvironmentInputKey.MASTER_IMAGES_REPOSITORY, { default: ConfigDefaults.MASTER_IMAGES_REPOSITORY }),
        masterImagesBranch: env.read(EnvironmentInputKey.MASTER_IMAGES_BRANCH, { default: ConfigDefaults.MASTER_IMAGES_BRANCH }),

        skipProjectApproval: env.readBool(EnvironmentInputKey.SKIP_PROJECT_APPROVAL),
        skipAnalysisApproval: env.readBool(EnvironmentInputKey.SKIP_ANALYSIS_APPROVAL),

        analysisTempSweepDays: readIntStrict(EnvironmentInputKey.ANALYSIS_TEMP_SWEEP_DAYS, ConfigDefaults.ANALYSIS_TEMP_SWEEP_DAYS, env),
        analysisTempSweepSchedule: env.read(
            EnvironmentInputKey.ANALYSIS_TEMP_SWEEP_SCHEDULE,
            { default: ConfigDefaults.ANALYSIS_TEMP_SWEEP_SCHEDULE },
        ),
    };

    // RabbitMQ
    const rabbitMqConnectionString = oneOf([
        env.readBool(EnvironmentInputKey.RABBITMQ_CONNECTION_STRING),
        env.read(EnvironmentInputKey.RABBITMQ_CONNECTION_STRING),
    ]);

    if (typeof rabbitMqConnectionString === 'string') {
        config.rabbitMqConnectionString = rabbitMqConnectionString;
    } else if (isBoolTrue(rabbitMqConnectionString)) {
        config.rabbitMqConnectionString = ConfigDefaults.RABBITMQ;
    }

    // Redis
    const redisConnectionString = oneOf([
        env.readBool(EnvironmentInputKey.REDIS_CONNECTION_STRING),
        env.read(EnvironmentInputKey.REDIS_CONNECTION_STRING),
    ]);

    if (typeof redisConnectionString === 'string') {
        config.redisConnectionString = redisConnectionString;
    } else if (isBoolTrue(redisConnectionString)) {
        config.redisConnectionString = ConfigDefaults.REDIS;
    }

    return config;
}

function readTrustProxy(env: IEnvix, key: string): TrustProxy | undefined {
    const raw = env.read(key);

    if (typeof raw !== 'string' || raw.trim().length === 0) {
        return undefined;
    }

    return canonicalizeTrustProxy(raw);
}
