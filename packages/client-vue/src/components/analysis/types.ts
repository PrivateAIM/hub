/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { AnalysisStep } from '../../core/analysis-state';

export type AnalysisStageState = 'done' | 'run' | 'fail' | 'wait' | 'idle';

export type AnalysisStage = {
    key: string,
    label: string,
    state: AnalysisStageState,
    sub: string,
    icon: string | null
};

/** Where an analysis stands, for the rail with the names of its steps. */
export type AnalysisStageCurrent = {
    step: AnalysisStep,
    status: string,
    /** The colour of the status. */
    statusClass?: string,
};
