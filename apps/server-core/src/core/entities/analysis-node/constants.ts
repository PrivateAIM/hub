/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { ProcessStatus } from '@privateaim/kit';

/** Execution statuses of a node that is not running anything (null is not idle). */
export const ANALYSIS_NODE_IDLE_EXECUTION_STATUSES: (`${ProcessStatus}` | null)[] = [
    ProcessStatus.EXECUTED,
    ProcessStatus.FAILED,
    ProcessStatus.STOPPED,
];
