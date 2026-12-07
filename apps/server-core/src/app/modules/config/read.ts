/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { isBoolTrue } from '@privateaim/kit';
import { EnvironmentName, canonicalizeTrustProxy, readIntStrict } from '@privateaim/server-kit';
import {
    oneOf,
    read,
    readBool,
} from 'envix';
import { ConfigDefaults, EnvironmentInputKey } from './constants.ts';
import type { TrustProxy } from '@privateaim/server-kit';
import type { Config } from './types.ts';

export function readConfigFromEnv(): Partial<Config> {
    const port = readIntStrict(EnvironmentInputKey.PORT, ConfigDefaults.PORT);

    const config: Partial<Config> = {
        env: read(EnvironmentInputKey.ENV, { default: EnvironmentName.DEVELOPMENT }) as `${EnvironmentName}`,
        port,

        realm: read(EnvironmentInputKey.REALM, { default: ConfigDefaults.REALM }),

        clientId: read(EnvironmentInputKey.CLIENT_ID, { default: ConfigDefaults.CLIENT_ID }),
        clientSecret: read(EnvironmentInputKey.CLIENT_SECRET, { default: ConfigDefaults.CLIENT_SECRET }),

        harborURL: read(EnvironmentInputKey.HARBOR_URL),

        authupURL: read(EnvironmentInputKey.AUTHUP_URL),
        telemetryURL: read(EnvironmentInputKey.TELEMETRY_URL),
        publicURL: read(EnvironmentInputKey.PUBLIC_URL, { default: `http://127.0.0.1:${port}/` }),

        trustProxy: readTrustProxy(EnvironmentInputKey.TRUST_PROXY),
        shutdownDelay: readIntStrict(EnvironmentInputKey.SHUTDOWN_DELAY),

        masterImagesOwner: read(EnvironmentInputKey.MASTER_IMAGES_OWNER, { default: ConfigDefaults.MASTER_IMAGES_OWNER }),
        masterImagesRepository: read(EnvironmentInputKey.MASTER_IMAGES_REPOSITORY, { default: ConfigDefaults.MASTER_IMAGES_REPOSITORY }),
        masterImagesBranch: read(EnvironmentInputKey.MASTER_IMAGES_BRANCH, { default: ConfigDefaults.MASTER_IMAGES_BRANCH }),

        skipProjectApproval: readBool(EnvironmentInputKey.SKIP_PROJECT_APPROVAL),
        skipAnalysisApproval: readBool(EnvironmentInputKey.SKIP_ANALYSIS_APPROVAL),

        analysisTempSweepDays: readIntStrict(EnvironmentInputKey.ANALYSIS_TEMP_SWEEP_DAYS, ConfigDefaults.ANALYSIS_TEMP_SWEEP_DAYS),
        analysisTempSweepSchedule: read(EnvironmentInputKey.ANALYSIS_TEMP_SWEEP_SCHEDULE, { default: ConfigDefaults.ANALYSIS_TEMP_SWEEP_SCHEDULE }),
    };

    // RabbitMQ
    const rabbitMqConnectionString = oneOf([
        readBool(EnvironmentInputKey.RABBITMQ_CONNECTION_STRING),
        read(EnvironmentInputKey.RABBITMQ_CONNECTION_STRING),
    ]);

    if (typeof rabbitMqConnectionString === 'string') {
        config.rabbitMqConnectionString = rabbitMqConnectionString;
    } else if (isBoolTrue(rabbitMqConnectionString)) {
        config.rabbitMqConnectionString = ConfigDefaults.RABBITMQ;
    }

    // Redis
    const redisConnectionString = oneOf([
        readBool(EnvironmentInputKey.REDIS_CONNECTION_STRING),
        read(EnvironmentInputKey.REDIS_CONNECTION_STRING),
    ]);

    if (typeof redisConnectionString === 'string') {
        config.redisConnectionString = redisConnectionString;
    } else if (isBoolTrue(redisConnectionString)) {
        config.redisConnectionString = ConfigDefaults.REDIS;
    }

    return config;
}

function readTrustProxy(key: string): TrustProxy | undefined {
    const raw = read(key);

    if (typeof raw !== 'string' || raw.trim().length === 0) {
        return undefined;
    }

    return canonicalizeTrustProxy(raw);
}
