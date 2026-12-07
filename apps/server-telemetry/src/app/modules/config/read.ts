/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { EnvironmentName, canonicalizeTrustProxy, readIntStrict } from '@privateaim/server-kit';
import { read } from 'envix';
import { ConfigDefaults, EnvironmentInputKey } from './constants.ts';
import type { TrustProxy } from '@privateaim/server-kit';
import type { Config } from './types.ts';

export function readConfigFromEnv(): Partial<Config> {
    return {
        env: read(EnvironmentInputKey.ENV, { default: EnvironmentName.DEVELOPMENT }) as `${EnvironmentName}`,
        port: readIntStrict(EnvironmentInputKey.PORT, ConfigDefaults.PORT),
        publicURL: read(EnvironmentInputKey.PUBLIC_URL, { default: ConfigDefaults.PUBLIC_URL }),

        clientId: read(EnvironmentInputKey.CLIENT_ID, { default: ConfigDefaults.CLIENT_ID }),
        clientSecret: read(EnvironmentInputKey.CLIENT_SECRET, { default: ConfigDefaults.CLIENT_SECRET }),

        realm: read(EnvironmentInputKey.REALM, { default: ConfigDefaults.REALM }),

        rabbitMqConnectionString: read(EnvironmentInputKey.RABBITMQ_CONNECTION_STRING),
        redisConnectionString: read(EnvironmentInputKey.REDIS_CONNECTION_STRING),
        authupURL: read(EnvironmentInputKey.AUTHUP_URL),

        trustProxy: readTrustProxy(EnvironmentInputKey.TRUST_PROXY),
        shutdownDelay: readIntStrict(EnvironmentInputKey.SHUTDOWN_DELAY),

        victoriaLogsURL: read(EnvironmentInputKey.VICTORIA_LOGS_URL),
        victoriaLogsIngestorURL: read(EnvironmentInputKey.VICTORIA_LOGS_INGESTOR_URL),
        victoriaLogsQuerierURL: read(EnvironmentInputKey.VICTORIA_LOGS_QUERIER_URL),

        eventRetentionDays: readIntStrict(EnvironmentInputKey.EVENT_RETENTION_DAYS, ConfigDefaults.EVENT_RETENTION_DAYS),
    };
}

function readTrustProxy(key: string): TrustProxy | undefined {
    const raw = read(key);

    if (typeof raw !== 'string' || raw.trim().length === 0) {
        return undefined;
    }

    return canonicalizeTrustProxy(raw);
}
