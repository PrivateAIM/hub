/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { AnalysisNode } from '@privateaim/core-kit';
import { ProcessStatus } from '@privateaim/kit';

export function getAnalysisNodeExecutionProgress(item: AnalysisNode): number {
    if (item.executionStatus === ProcessStatus.EXECUTED) {
        return 100;
    }

    return item.executionProgress || 0;
}

export function getAnalysisNodeExecutionProgressColor(item: AnalysisNode): string {
    switch (item.executionStatus) {
        case ProcessStatus.EXECUTED:
            return 'bg-status-success';
        case ProcessStatus.FAILED:
            return 'bg-status-error';
        case ProcessStatus.STOPPED:
        case ProcessStatus.STOPPING:
            return 'bg-status-waiting';
        default:
            return 'bg-status-active';
    }
}
