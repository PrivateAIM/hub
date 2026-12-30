/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { AnalysisStep } from '@privateaim/client-vue';
import {
    ACTIVE_PROCESS_STATUSES,
    describeActiveProcess,
    describeAnalysisConfiguration,
    resolveAnalysisNodeApprovalState,
    resolveAnalysisNodeExecutionState,
    resolveAnalysisStage,
    resolveAnalysisState,
} from '@privateaim/client-vue';
import { ProcessStatus } from '@privateaim/kit';
import type { ProjectAnalysesCountKey } from '../../composables/entities/project/types';
import type {
    AnalysisProcess,
    AnalysisProgress,
    AnalysisProgressSource,
    ProjectStatsCard,
    ProjectTone,
    RequestExecutionSource,
} from './types';

export const TONE_CLASS: Record<ProjectTone, string> = {
    success: 'text-success-700 dark:text-success-300',
    error: 'text-error-700 dark:text-error-300',
    warning: 'text-warning-700 dark:text-warning-300',
    info: 'text-info-700 dark:text-info-300',
    // text-fg-muted has too little contrast on a grey card
    neutral: 'text-fg/75',
};

/** The numbers of the analyses of a project, by the value of their status filter. */
export const buildAnalysisStatsCards = (counts: Partial<Record<ProjectAnalysesCountKey, number>>) : ProjectStatsCard[] => [
    {
        key: '',
        label: 'Total',
        value: counts.analyses,
    },
    {
        key: 'running',
        label: 'In progress',
        value: counts.progress,
    },
    {
        key: 'completed',
        label: 'Finished',
        value: counts.finished,
        tone: 'success',
    },
    {
        key: 'failed',
        label: 'Failed',
        value: counts.failed,
        tone: 'error',
    },
];

const buildProgress = (step: AnalysisStep, status: string, tone: ProjectTone) : AnalysisProgress => ({
    step,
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

/** Amber where the rail waits for somebody, else neutral. */
function describeWaiting(input: AnalysisProgressSource) : AnalysisProgress {
    if (resolveAnalysisStage(input) === 'configuration') {
        return buildProgress('configuration', describeAnalysisConfiguration(input), 'warning');
    }

    const {
        buildStatus, 
        distributionStatus, 
        executionStatus, 
    } = input;

    if (executionStatus) {
        return buildProgress('execution', 'stopped', 'neutral');
    }

    // the nodes start it themselves, whatever became of their approval
    if (distributionStatus === ProcessStatus.EXECUTED) {
        return buildProgress('execution', 'ready', 'neutral');
    }

    // before the approval, as nodes approve the built image
    if (buildStatus !== ProcessStatus.EXECUTED) {
        return buildProgress('build', buildStatus ? 'stopped' : 'ready', 'neutral');
    }

    // the server refuses to distribute, also again, without every approval
    if (!input.nodes) {
        return buildProgress('approval', 'no nodes', 'neutral');
    }

    if (input.nodesApproved < input.nodes) {
        return buildProgress('approval', `${input.nodesApproved} of ${input.nodes}`, 'warning');
    }

    return buildProgress('distribution', distributionStatus ? 'stopped' : 'ready', 'neutral');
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
            const process = processes.find((el) => el.status && ACTIVE_PROCESS_STATUSES.includes(el.status))!;

            return buildProgress(process.step, describeActiveProcess(process.status, process.progress), 'info');
        }
        default:
            return describeWaiting(input);
    }
}

/**
 * The execution of an analysis on one node, as its operators see it. It comes
 * before the approval, as a decision taken back does not stop it.
 */
export function describeRequestExecution(input: RequestExecutionSource) : AnalysisProgress {
    switch (resolveAnalysisNodeExecutionState(input)) {
        case 'done':
            return buildProgress('execution', 'completed', 'success');
        case 'failed':
            return buildProgress('execution', 'failed', 'error');
        case 'stopped':
            return buildProgress('execution', 'stopped', 'neutral');
        case 'running':
            return buildProgress('execution', describeActiveProcess(input.executionStatus, input.executionProgress), 'info');
        default:
    }

    switch (resolveAnalysisNodeApprovalState(input)) {
        case 'approved':
            return buildProgress('execution', 'not started', 'neutral');
        case 'rejected':
            return buildProgress('approval', 'rejected', 'neutral');
        default: {
            // the server refuses an approval before the image is built
            const isBuilt = !input.analysis || input.analysis.buildStatus === ProcessStatus.EXECUTED;

            return isBuilt ?
                buildProgress('approval', 'pending', 'warning') :
                buildProgress('build', 'not finished', 'neutral');
        }
    }
}
