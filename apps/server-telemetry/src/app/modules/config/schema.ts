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

export const ConfigSchema: Schema<Config> = {
    ...BaseServerConfigSchema,

    publicURL: {
        validator: createValidator(zod.url()),
        description: 'The URL the service is reached at.',
        default: ConfigDefaults.PUBLIC_URL,
        env: EnvironmentInputKey.PUBLIC_URL,
        rejectEmpty: true,
    },

    // Fail loud at boot on a value the stamp cannot represent. A negative
    // retention would stamp an already-expired row on every write, and a value
    // large enough to push `Date.now() + days * DAY_IN_MS` past the ±8.64e15ms
    // Date range makes `toISOString()` throw INSIDE EventComponentCreateHandler —
    // which catches, emits `creationFailed` and drops the row, so a single typo
    // would silently disable auditing entirely.
    // 36500 days is a century; anything beyond that is not a retention policy.
    eventRetentionDays: {
        validator: createValidator(zod.number().int().nonnegative().max(36500)),
        description: 'Days a bus-ingested event row is kept; 0 keeps rows forever.',
        default: ConfigDefaults.EVENT_RETENTION_DAYS,
        env: EnvironmentInputKey.EVENT_RETENTION_DAYS,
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

    victoriaLogsURL: {
        validator: createValidator(zod.url().nullable()),
        description: 'The VictoriaLogs server, for ingestion and queries.',
        default: undefined,
        env: EnvironmentInputKey.VICTORIA_LOGS_URL,
        rejectEmpty: true,
    },
    victoriaLogsIngestorURL: {
        validator: createValidator(zod.url().nullable()),
        description: 'The VictoriaLogs ingestor, when it differs from VICTORIA_LOGS_URL.',
        default: undefined,
        env: EnvironmentInputKey.VICTORIA_LOGS_INGESTOR_URL,
        rejectEmpty: true,
    },
    victoriaLogsQuerierURL: {
        validator: createValidator(zod.url().nullable()),
        description: 'The VictoriaLogs querier, when it differs from VICTORIA_LOGS_URL.',
        default: undefined,
        env: EnvironmentInputKey.VICTORIA_LOGS_QUERIER_URL,
        rejectEmpty: true,
    },
};
