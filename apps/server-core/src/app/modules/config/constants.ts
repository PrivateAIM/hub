/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { TypedToken } from 'eldin';
import { ConfigInjectionKey as BaseConfigInjectionKey } from '@privateaim/server-kit';
import type { Config } from './types.ts';

export const ConfigInjectionKey = BaseConfigInjectionKey as unknown as TypedToken<Config>;

export enum EnvironmentInputKey {
    ENV = 'NODE_ENV',
    PORT = 'PORT',

    CLIENT_ID = 'CLIENT_ID',
    CLIENT_SECRET = 'CLIENT_SECRET',

    REALM = 'REALM',

    RABBITMQ_CONNECTION_STRING = 'RABBITMQ_CONNECTION_STRING',
    REDIS_CONNECTION_STRING = 'REDIS_CONNECTION_STRING',
    HARBOR_URL = 'HARBOR_URL',

    AUTHUP_URL = 'AUTHUP_URL',
    TELEMETRY_URL = 'TELEMETRY_URL',

    PUBLIC_URL = 'PUBLIC_URL',

    TRUST_PROXY = 'TRUST_PROXY',
    SHUTDOWN_DELAY = 'SHUTDOWN_DELAY',

    MASTER_IMAGES_OWNER = 'MASTER_IMAGES_OWNER',
    MASTER_IMAGES_REPOSITORY = 'MASTER_IMAGES_REPOSITORY',
    MASTER_IMAGES_BRANCH = 'MASTER_IMAGES_BRANCH',

    SKIP_PROJECT_APPROVAL = 'SKIP_PROJECT_APPROVAL',
    SKIP_ANALYSIS_APPROVAL = 'SKIP_ANALYSIS_APPROVAL',

    ANALYSIS_TEMP_SWEEP_DAYS = 'ANALYSIS_TEMP_SWEEP_DAYS',
    ANALYSIS_TEMP_SWEEP_SCHEDULE = 'ANALYSIS_TEMP_SWEEP_SCHEDULE',
}

export const ConfigDefaults = {
    PORT: 3000,

    REALM: 'master',

    CLIENT_ID: 'system',
    CLIENT_SECRET: 'start123',

    REDIS: 'redis://127.0.0.1',

    RABBITMQ: 'amqp://root:start123@127.0.0.1',

    MASTER_IMAGES_OWNER: 'PrivateAim',
    MASTER_IMAGES_REPOSITORY: 'master-images',
    MASTER_IMAGES_BRANCH: 'master',

    ANALYSIS_TEMP_SWEEP_DAYS: 7,
    ANALYSIS_TEMP_SWEEP_SCHEDULE: '0 2 * * *',
} as const;
