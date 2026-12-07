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

        clientId: read(EnvironmentInputKey.CLIENT_ID, { default: ConfigDefaults.CLIENT_ID }),
        clientSecret: read(EnvironmentInputKey.CLIENT_SECRET, { default: ConfigDefaults.CLIENT_SECRET }),

        realm: read(EnvironmentInputKey.REALM, { default: ConfigDefaults.REALM }),

        rabbitMqConnectionString: read(EnvironmentInputKey.RABBITMQ_CONNECTION_STRING),
        redisConnectionString: read(EnvironmentInputKey.REDIS_CONNECTION_STRING, { required: true }),
        authupURL: read(EnvironmentInputKey.AUTHUP_URL, { default: ConfigDefaults.AUTHUP_URL }),

        trustProxy: readTrustProxy(EnvironmentInputKey.TRUST_PROXY),
        shutdownDelay: readIntStrict(EnvironmentInputKey.SHUTDOWN_DELAY),
    };
}

function readTrustProxy(key: string): TrustProxy | undefined {
    const raw = read(key);

    if (typeof raw !== 'string' || raw.trim().length === 0) {
        return undefined;
    }

    return canonicalizeTrustProxy(raw);
}
