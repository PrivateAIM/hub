/*
 * Copyright (c) 2023-2024.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { BaseServerConfig } from '@privateaim/server-kit';

export type Config = BaseServerConfig & {
    authupURL: string,
    rabbitMqConnectionString: string,

    coreURL: string,
    storageURL: string,

    /**
     * Seconds a docker image build or push may take in total
     * before the worker stops waiting and reports it as failed.
     */
    dockerOperationTimeout: number,
    /**
     * Seconds the start waits for the docker daemon to become reachable.
     */
    dockerDaemonWaitTimeout: number,
};

/**
 * The keys without a default: a source must supply them.
 */
export type ConfigRequiredKey = 'coreURL' | 'authupURL' | 'storageURL';
