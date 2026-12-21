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
import type { Config } from './types.ts';

export const ConfigSchema: Schema<Config, 'redisConnectionString'> = {
    ...BaseServerConfigSchema,

    // server-messenger links to nothing: PUBLIC_URL is not read.
    publicURL: {
        validator: createValidator(zod.url()),
        description: 'The URL the service is reached at.',
        default: undefined,
    },

    authupURL: {
        validator: createValidator(zod.url()),
        description: 'The Authup API.',
        default: ConfigDefaults.AUTHUP_URL,
        env: EnvironmentInputKey.AUTHUP_URL,
        rejectEmpty: true,
    },
    redisConnectionString: {
        validator: createValidator(zod.string().min(1)),
        description: 'The Redis connection string.',
        env: EnvironmentInputKey.REDIS_CONNECTION_STRING,
        rejectEmpty: true,
        required: true,
    },
    rabbitMqConnectionString: {
        validator: createValidator(zod.string().min(1)),
        description: 'The RabbitMQ connection string.',
        default: undefined,
        env: EnvironmentInputKey.RABBITMQ_CONNECTION_STRING,
        rejectEmpty: true,
    },
};
