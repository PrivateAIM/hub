/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { AnalysisConfigurationSource, AnalysisStateSource, AnalysisStep } from '@privateaim/client-vue';
import type { Analysis, AnalysisNode } from '@privateaim/core-kit';

export type ProjectTone = 'success' | 'error' | 'warning' | 'info' | 'neutral';

export type ProjectStatsCard = {
    /** The value of the filter it stands for, empty for the total. */
    key: string,
    label: string,
    /** Shown as a dash while it is not known. */
    value?: number,
    tone?: 'success' | 'error' | 'warning',
};

export type ProjectTab = {
    label: string,
    url: string,
    /** Hidden while it is not known. */
    count?: number,
};

export type AnalysisProgressSource = AnalysisConfigurationSource & AnalysisStateSource & Pick<
    Analysis,
    'buildProgress' |
    'distributionProgress' |
    'executionProgress' |
    'nodes' |
    'nodesApproved'
>;

export type AnalysisProcess = {
    step: AnalysisStep,
    status: Analysis['buildStatus'],
    progress: number | null,
};

/** The step an analysis stands at, and how it goes there. */
export type AnalysisProgress = {
    step: AnalysisStep,
    /** Its progress or status. */
    status: string,
    /** Of the status alone. */
    tone: ProjectTone,
};

export type RequestExecutionSource = Pick<
    AnalysisNode,
    'approvalStatus' |
    'executionStatus' |
    'executionProgress'
> & {
    /** Missing when the relation is not loaded. */
    analysis?: Pick<Analysis, 'buildStatus'>,
};
