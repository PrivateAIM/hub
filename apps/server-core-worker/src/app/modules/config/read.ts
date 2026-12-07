/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { EnvironmentName, readIntStrict } from '@privateaim/server-kit';
import { read } from 'envix';
import { ConfigDefaults, EnvironmentInputKey } from './constants.ts';
import type { Config } from './types.ts';

export function readConfigFromEnv(): Partial<Config> {
    return {
        env: read(EnvironmentInputKey.ENV, { default: EnvironmentName.DEVELOPMENT }) as `${EnvironmentName}`,
        port: readIntStrict(EnvironmentInputKey.PORT, ConfigDefaults.PORT),

        clientId: read(EnvironmentInputKey.CLIENT_ID, { default: ConfigDefaults.CLIENT_ID }),
        clientSecret: read(EnvironmentInputKey.CLIENT_SECRET, { default: ConfigDefaults.CLIENT_SECRET }),

        realm: read(EnvironmentInputKey.REALM, { default: ConfigDefaults.REALM }),

        rabbitMqConnectionString: read(EnvironmentInputKey.RABBITMQ_CONNECTION_STRING, { default: ConfigDefaults.RABBITMQ }),

        coreURL: read(EnvironmentInputKey.CORE_URL, { required: true }),
        authupURL: read(EnvironmentInputKey.AUTHUP_URL, { required: true }),
        storageURL: read(EnvironmentInputKey.STORAGE_URL, { required: true }),

        dockerOperationTimeout: readIntStrict(EnvironmentInputKey.DOCKER_OPERATION_TIMEOUT, ConfigDefaults.DOCKER_OPERATION_TIMEOUT),
        dockerDaemonWaitTimeout: readIntStrict(EnvironmentInputKey.DOCKER_DAEMON_WAIT_TIMEOUT, ConfigDefaults.DOCKER_DAEMON_WAIT_TIMEOUT),
    };
}
