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

export const ConfigSchema: Schema<Config, 'capabilityClientId'> = {
    ...BaseServerConfigSchema,

    publicURL: {
        validator: createValidator(zod.url()),
        description: 'The URL the service is reached at.',
        default: ConfigDefaults.PUBLIC_URL,
        env: EnvironmentInputKey.PUBLIC_URL,
        rejectEmpty: true,
    },

    capabilityClientId: {
        validator: createValidator(zod.string().min(1)),
        description: 'The Authup client whose capability-token exchanges are accepted; CLIENT_ID when unset.',
        env: EnvironmentInputKey.CAPABILITY_CLIENT_ID,
        rejectEmpty: true,
        resolve: ({ value, get }) => (typeof value === 'string' ? value : String(get('clientId'))),
    },

    authupURL: {
        validator: createValidator(zod.url()),
        description: 'The Authup API.',
        default: undefined,
        env: EnvironmentInputKey.AUTHUP_URL,
        rejectEmpty: true,
    },
    redisConnectionString: {
        validator: createValidator(zod.string().min(1)),
        description: 'The Redis connection string.',
        default: undefined,
        env: EnvironmentInputKey.REDIS_CONNECTION_STRING,
        rejectEmpty: true,
    },
    rabbitMqConnectionString: {
        validator: createValidator(zod.string().min(1)),
        description: 'The RabbitMQ connection string.',
        default: undefined,
        env: EnvironmentInputKey.RABBITMQ_CONNECTION_STRING,
        rejectEmpty: true,
    },
    minioConnectionString: {
        validator: createValidator(zod.string().min(1)),
        description: 'The MinIO connection string; files are kept on disk when unset.',
        default: undefined,
        env: EnvironmentInputKey.MINIO_CONNECTION_STRING,
        rejectEmpty: true,
    },

    // STORAGE_PATH has never reached the config (the validator before
    // confinity did not mount the key and dropped it), so it is not read
    // here either: honouring it now would move the files of a deployment
    // that sets it.
    storagePath: {
        validator: createValidator(zod.string().min(1)),
        description: 'The directory files are kept in without MinIO.',
        default: undefined,
    },
};
