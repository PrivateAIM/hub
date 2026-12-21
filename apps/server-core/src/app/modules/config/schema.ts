/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { BaseServerConfigSchema } from '@privateaim/server-kit';
import { createValidator } from '@validup/zod';
import type { Schema, SchemaEnvReader } from 'confinity';
import { readEnvBool, readEnvBoolOrString } from 'confinity';
import zod from 'zod';
import { ConfigDefaults, EnvironmentInputKey } from './constants.ts';
import type { Config } from './types.ts';

/**
 * A connection string, or a boolean word: `true` connects to `fallback`,
 * `false` leaves the key unset.
 */
function createConnectionReader(fallback: string): SchemaEnvReader {
    return (raw, name) => {
        const value = readEnvBoolOrString(raw, name);

        if (typeof value === 'boolean') {
            return value ? fallback : undefined;
        }

        return value;
    };
}

export const ConfigSchema: Schema<Config, 'publicURL'> = {
    ...BaseServerConfigSchema,

    publicURL: {
        validator: createValidator(zod.url()),
        description: 'The URL the service is reached at; http://127.0.0.1:<port>/ when unset.',
        env: EnvironmentInputKey.PUBLIC_URL,
        rejectEmpty: true,
        resolve: ({ value, get }) => (typeof value === 'string' ? value : `http://127.0.0.1:${get('port')}/`),
    },

    authupURL: {
        validator: createValidator(zod.url()),
        description: 'The Authup API.',
        default: undefined,
        env: EnvironmentInputKey.AUTHUP_URL,
        rejectEmpty: true,
    },
    telemetryURL: {
        validator: createValidator(zod.url()),
        description: 'The telemetry service.',
        default: undefined,
        env: EnvironmentInputKey.TELEMETRY_URL,
        rejectEmpty: true,
    },
    harborURL: {
        validator: createValidator(zod.url()),
        description: 'The Harbor registry.',
        default: undefined,
        env: EnvironmentInputKey.HARBOR_URL,
        rejectEmpty: true,
    },

    redisConnectionString: {
        validator: createValidator(zod.string().min(1)),
        description: `The Redis connection string; "true" connects to ${ConfigDefaults.REDIS}.`,
        default: undefined,
        env: EnvironmentInputKey.REDIS_CONNECTION_STRING,
        readEnv: createConnectionReader(ConfigDefaults.REDIS),
    },
    rabbitMqConnectionString: {
        validator: createValidator(zod.string().min(1)),
        description: 'The RabbitMQ connection string; "true" connects to the local default broker.',
        default: undefined,
        env: EnvironmentInputKey.RABBITMQ_CONNECTION_STRING,
        readEnv: createConnectionReader(ConfigDefaults.RABBITMQ),
    },

    masterImagesOwner: {
        validator: createValidator(zod.string().min(1)),
        description: 'The GitHub owner of the master images repository.',
        default: ConfigDefaults.MASTER_IMAGES_OWNER,
        env: EnvironmentInputKey.MASTER_IMAGES_OWNER,
        rejectEmpty: true,
    },
    masterImagesRepository: {
        validator: createValidator(zod.string().min(1)),
        description: 'The GitHub repository of the master images.',
        default: ConfigDefaults.MASTER_IMAGES_REPOSITORY,
        env: EnvironmentInputKey.MASTER_IMAGES_REPOSITORY,
        rejectEmpty: true,
    },
    masterImagesBranch: {
        validator: createValidator(zod.string().min(1)),
        description: 'The branch of the master images repository.',
        default: ConfigDefaults.MASTER_IMAGES_BRANCH,
        env: EnvironmentInputKey.MASTER_IMAGES_BRANCH,
        rejectEmpty: true,
    },

    skipProjectApproval: {
        validator: createValidator(zod.boolean()),
        description: 'Approve every project on creation.',
        default: false,
        env: EnvironmentInputKey.SKIP_PROJECT_APPROVAL,
        readEnv: readEnvBool,
    },
    skipAnalysisApproval: {
        validator: createValidator(zod.boolean()),
        description: 'Approve every analysis on creation.',
        default: false,
        env: EnvironmentInputKey.SKIP_ANALYSIS_APPROVAL,
        readEnv: readEnvBool,
    },

    analysisTempSweepDays: {
        validator: createValidator(zod.number().int().nonnegative().max(3650)),
        description: 'Days an analysis TEMP bucket file is kept; 0 turns the sweep off.',
        default: ConfigDefaults.ANALYSIS_TEMP_SWEEP_DAYS,
        env: EnvironmentInputKey.ANALYSIS_TEMP_SWEEP_DAYS,
    },
    analysisTempSweepSchedule: {
        validator: createValidator(zod.string().min(1)),
        description: 'The cron schedule of the analysis TEMP sweep.',
        default: ConfigDefaults.ANALYSIS_TEMP_SWEEP_SCHEDULE,
        env: EnvironmentInputKey.ANALYSIS_TEMP_SWEEP_SCHEDULE,
        rejectEmpty: true,
    },
};
