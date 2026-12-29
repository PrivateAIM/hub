/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import {
    resolveAnalysisNodeApprovalState,
    resolveAnalysisNodeExecutionState,
    resolveAnalysisStage,
    resolveAnalysisState,
} from '@privateaim/client-vue';
import { ProcessStatus } from '@privateaim/kit';
import type {
    AnalysisProgress,
    AnalysisProgressSource,
    ProjectTone,
    RequestExecutionSource,
} from './types';

export const TONE_CLASS: Record<ProjectTone, string> = {
    success: 'text-success-700 dark:text-success-300',
    error: 'text-error-700 dark:text-error-300',
    warning: 'text-warning-700 dark:text-warning-300',
    info: 'text-info-700 dark:text-info-300',
    neutral: 'text-fg-muted',
};

const ACTIVE_STATUSES: (`${ProcessStatus}` | null)[] = [
    ProcessStatus.STARTING,
    ProcessStatus.STARTED,
    ProcessStatus.EXECUTING,
    ProcessStatus.STOPPING,
];

function describeActiveStep(input: AnalysisProgressSource) : string {
    const nodes = `${input.nodes} ${input.nodes === 1 ? 'node' : 'nodes'}`;

    if (ACTIVE_STATUSES.includes(input.executionStatus)) {
        return input.executionStatus === ProcessStatus.STOPPING ? 'Stopping' : `Running on ${nodes}`;
    }

    return ACTIVE_STATUSES.includes(input.distributionStatus) ? `Distributing to ${nodes}` : 'Building';
}

function describeFailedStep(input: AnalysisProgressSource) : string {
    if (input.executionStatus === ProcessStatus.FAILED) {
        return 'Execution failed';
    }

    return input.distributionStatus === ProcessStatus.FAILED ? 'Distribution failed' : 'Build failed';
}

function describeWaiting(input: AnalysisProgressSource) : string {
    if (resolveAnalysisStage(input) === 'configuration') {
        return 'In configuration';
    }

    if ([input.buildStatus, input.distributionStatus, input.executionStatus].includes(ProcessStatus.STOPPED)) {
        return 'Stopped';
    }

    if (input.nodesApproved < input.nodes) {
        return `Waiting for approval, ${input.nodesApproved} of ${input.nodes}`;
    }

    if (input.distributionStatus) {
        return 'Ready to run';
    }

    return input.buildStatus ? 'Ready to distribute' : 'Ready to build';
}

/** The line below the stage rail: what the analysis does or waits for. */
export function describeAnalysisProgress(input: AnalysisProgressSource) : AnalysisProgress {
    switch (resolveAnalysisState(input)) {
        case 'failed':
            return { label: describeFailedStep(input), tone: 'error' };
        case 'finished':
            return { label: 'Execution completed', tone: 'success' };
        case 'progress':
            return { label: describeActiveStep(input), tone: 'info' };
        default:
            return { label: describeWaiting(input), tone: 'neutral' };
    }
}

/** The execution of an analysis on one node, as its operators see it. */
export function describeRequestExecution(input: RequestExecutionSource) : AnalysisProgress {
    const approval = resolveAnalysisNodeApprovalState(input);

    if (approval === 'rejected') {
        return { label: '–', tone: 'neutral' };
    }

    if (approval === 'pending') {
        // the server refuses an approval before the image is built
        const isBuilt = !input.analysis || input.analysis.buildStatus === ProcessStatus.EXECUTED;

        return { label: isBuilt ? 'Waiting for approval' : 'Waiting for the image', tone: 'neutral' };
    }

    switch (resolveAnalysisNodeExecutionState(input)) {
        case 'done':
            return { label: 'Completed', tone: 'success' };
        case 'failed':
            return { label: 'Failed', tone: 'error' };
        case 'stopped':
            return { label: 'Stopped', tone: 'neutral' };
        case 'running': {
            if (input.executionStatus === ProcessStatus.STOPPING) {
                return { label: 'Stopping', tone: 'info' };
            }

            const progress = typeof input.executionProgress === 'number' ? ` · ${input.executionProgress}%` : '';

            return { label: `Running${progress}`, tone: 'info' };
        }
        default:
            return { label: 'Not started', tone: 'neutral' };
    }
}
