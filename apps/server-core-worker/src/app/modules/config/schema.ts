/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { BaseServerConfigSchema } from '@privateaim/server-kit';
import { createValidator } from '@validup/zod';
import type { Schema } from 'confinity';
import zod from 'zod';
import { ConfigDefaults, EnvironmentInputKey } from './constants.ts';
import type { Config, ConfigRequiredKey } from './types.ts';

export const ConfigSchema: Schema<Config, ConfigRequiredKey> = {
    ...BaseServerConfigSchema,

    // The worker serves no proxied traffic and stops at once: neither
    // TRUST_PROXY nor SHUTDOWN_DELAY is read.
    trustProxy: {
        validator: BaseServerConfigSchema.trustProxy.validator,
        description: BaseServerConfigSchema.trustProxy.description,
        default: undefined,
    },
    shutdownDelay: {
        validator: BaseServerConfigSchema.shutdownDelay.validator,
        description: BaseServerConfigSchema.shutdownDelay.description,
        default: undefined,
    },
    // The worker evaluates no permission: AUTHUP_DECISION_POINT is not read.
    authupDecisionPoint: {
        validator: BaseServerConfigSchema.authupDecisionPoint.validator,
        description: BaseServerConfigSchema.authupDecisionPoint.description,
        default: undefined,
    },

    // Neither is read: the worker links to nothing and holds no cache.
    publicURL: {
        validator: createValidator(zod.url()),
        description: 'The URL the service is reached at.',
        default: undefined,
    },
    redisConnectionString: {
        validator: createValidator(zod.string().min(1)),
        description: 'The Redis connection string.',
        default: undefined,
    },

    rabbitMqConnectionString: {
        validator: createValidator(zod.string().min(1)),
        description: 'The RabbitMQ connection string.',
        default: ConfigDefaults.RABBITMQ,
        env: EnvironmentInputKey.RABBITMQ_CONNECTION_STRING,
        rejectEmpty: true,
    },

    coreURL: {
        validator: createValidator(zod.url()),
        description: 'The core service.',
        env: EnvironmentInputKey.CORE_URL,
        rejectEmpty: true,
        required: true,
    },
    authupURL: {
        validator: createValidator(zod.url()),
        description: 'The Authup API.',
        env: EnvironmentInputKey.AUTHUP_URL,
        rejectEmpty: true,
        required: true,
    },
    storageURL: {
        validator: createValidator(zod.url()),
        description: 'The storage service.',
        env: EnvironmentInputKey.STORAGE_URL,
        rejectEmpty: true,
        required: true,
    },

    // docken caps a timeout at 2 ** 31 - 1 ms (~24.8 days); a week stays well below it.
    dockerOperationTimeout: {
        validator: createValidator(zod.number().int().positive().max(7 * 24 * 3600)),
        description: 'Seconds a docker image build or push may take in total.',
        default: ConfigDefaults.DOCKER_OPERATION_TIMEOUT,
        env: EnvironmentInputKey.DOCKER_OPERATION_TIMEOUT,
    },
    dockerDaemonWaitTimeout: {
        validator: createValidator(zod.number().int().positive().max(3600)),
        description: 'Seconds the start waits for the docker daemon to become reachable.',
        default: ConfigDefaults.DOCKER_DAEMON_WAIT_TIMEOUT,
        env: EnvironmentInputKey.DOCKER_DAEMON_WAIT_TIMEOUT,
    },
};
