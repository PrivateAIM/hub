/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { Logger } from '@privateaim/server-kit';
import type { IAnalysisTempSweeper } from '../../../core/services/analysis-temp-sweeper/index.ts';

export type AnalysisTempSweepComponentContext = {
    sweeper: Pick<IAnalysisTempSweeper, 'sweep'>,
    schedule: string,
    /**
     * Runs a pass exclusively across replicas (a database lock in production).
     */
    lock: <T>(fn: () => Promise<T>) => Promise<T>,
    logger?: Logger,
};
