/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { Analysis } from '@privateaim/core-kit';

export type AnalysisState = 'failed' | 'finished' | 'progress' | 'waiting';

/**
 * Where an analysis stands now. `waiting` lies between two steps: for the
 * build, for the approval of the nodes or for the start of the execution.
 */
export type AnalysisStageKey = 'configuration' | 'waiting' | 'build' | 'distribution' | 'execution';

export type AnalysisStateSource = Pick<
    Analysis,
    'configurationLocked' | 'buildStatus' | 'distributionStatus' | 'executionStatus'
>;
