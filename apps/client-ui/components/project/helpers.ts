/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { AnalysisStep } from '@privateaim/client-vue';
import {
    ANALYSIS_STEP_LABEL,
    describeAnalysisConfiguration,
    resolveAnalysisNodeApprovalState,
    resolveAnalysisNodeExecutionState,
    resolveAnalysisStage,
    resolveAnalysisState,
} from '@privateaim/client-vue';
import { ProcessStatus } from '@privateaim/kit';
import type {
    AnalysisProcess,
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

const buildProgress = (step: AnalysisStep, status: string, tone: ProjectTone) : AnalysisProgress => ({
    step: ANALYSIS_STEP_LABEL[step],
    status,
    tone,
});

/** The steps with a process of their own, the latest first. */
const listProcesses = (input: AnalysisProgressSource) : AnalysisProcess[] => [
    {
        step: 'execution', 
        status: input.executionStatus, 
        progress: input.executionProgress, 
    },
    {
        step: 'distribution', 
        status: input.distributionStatus, 
        progress: input.distributionProgress, 
    },
    {
        step: 'build', 
        status: input.buildStatus, 
        progress: input.buildProgress, 
    },
];

function describeActive({ progress, status }: Omit<AnalysisProcess, 'step'>) : string {
    if (status === ProcessStatus.STOPPING) {
        return 'stopping';
    }

    if (!progress && (status === ProcessStatus.STARTING || status === ProcessStatus.STARTED)) {
        return 'starting';
    }

    return typeof progress === 'number' ? `${progress}%` : 'running';
}

/** Amber where the rail waits for somebody, else neutral. */
function describeWaiting(input: AnalysisProgressSource) : AnalysisProgress {
    if (resolveAnalysisStage(input) === 'configuration') {
        return buildProgress('configuration', describeAnalysisConfiguration(input), 'warning');
    }

    const stopped = listProcesses(input).find((el) => el.status === ProcessStatus.STOPPED);

    if (stopped) {
        return buildProgress(stopped.step, 'stopped', 'neutral');
    }

    // before the approval, as nodes approve the built image
    if (!input.buildStatus) {
        return buildProgress('build', 'ready', 'neutral');
    }

    if (input.nodesApproved < input.nodes) {
        return buildProgress('approval', `${input.nodesApproved} of ${input.nodes}`, 'warning');
    }

    return buildProgress(input.distributionStatus ? 'execution' : 'distribution', 'ready', 'neutral');
}

/**
 * The line below the stage rail: a step the rail highlights, the latest one if
 * there are several, and its progress or status.
 */
export function describeAnalysisProgress(input: AnalysisProgressSource) : AnalysisProgress {
    const processes = listProcesses(input);

    switch (resolveAnalysisState(input)) {
        case 'failed': {
            const { step } = processes.find((el) => el.status === ProcessStatus.FAILED)!;

            return buildProgress(step, 'failed', 'error');
        }
        case 'finished':
            return buildProgress('execution', 'completed', 'success');
        case 'progress': {
            const process = processes.find((el) => ACTIVE_STATUSES.includes(el.status))!;

            return buildProgress(process.step, describeActive(process), 'info');
        }
        default:
            return describeWaiting(input);
    }
}

/** The execution of an analysis on one node, as its operators see it. */
export function describeRequestExecution(input: RequestExecutionSource) : AnalysisProgress {
    const approval = resolveAnalysisNodeApprovalState(input);

    if (approval === 'rejected') {
        return buildProgress('approval', 'rejected', 'neutral');
    }

    if (approval === 'pending') {
        // the server refuses an approval before the image is built
        const isBuilt = !input.analysis || input.analysis.buildStatus === ProcessStatus.EXECUTED;

        return isBuilt ?
            buildProgress('approval', 'pending', 'warning') :
            buildProgress('build', 'not finished', 'neutral');
    }

    switch (resolveAnalysisNodeExecutionState(input)) {
        case 'done':
            return buildProgress('execution', 'completed', 'success');
        case 'failed':
            return buildProgress('execution', 'failed', 'error');
        case 'stopped':
            return buildProgress('execution', 'stopped', 'neutral');
        case 'running': {
            if (input.executionStatus === ProcessStatus.STOPPING) {
                return buildProgress('execution', 'stopping', 'info');
            }

            const progress = typeof input.executionProgress === 'number' ? `${input.executionProgress}%` : 'running';

            return buildProgress('execution', progress, 'info');
        }
        default:
            return buildProgress('execution', 'not started', 'neutral');
    }
}
