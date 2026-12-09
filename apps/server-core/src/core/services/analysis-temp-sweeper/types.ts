/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { Logger } from '@privateaim/server-kit';
import type { IAnalysisBucketFileRepository } from '../../entities/analysis-bucket-file/types.ts';
import type { IAnalysisNodeMetadataRecalculator, IAnalysisNodeRepository } from '../../entities/analysis-node/types.ts';
import type { IAnalysisRepository } from '../../entities/analysis/types.ts';
import type { IAnalysisStorageManager } from '../analysis-storage-manager/types.ts';

export type AnalysisTempSweeperContext = {
    analysisNodeRepository: IAnalysisNodeRepository;
    /** Core's mirror of the bucket files: storage's CLEARING_FINISHED empties it. */
    analysisBucketFileRepository: Pick<IAnalysisBucketFileRepository, 'existsInBucket'>;
    analysisRepository: Pick<IAnalysisRepository, 'findOneById'>;
    storageManager: Pick<IAnalysisStorageManager, 'clear'>;
    recalculator: Pick<IAnalysisNodeMetadataRecalculator, 'recalc'>;
    /** Whole days; > 0. */
    thresholdDays: number;
    logger?: Logger;
};

export type AnalysisTempSweepResult = {
    /** TEMP cleared; every node was already idle, or the analysis had finished. */
    cleared: string[];
    /** TEMP confirmed empty and the unfinished nodes set to stopped. */
    stopped: string[];
    /**
     * Clear dispatched while the mirror still held TEMP files: the nodes are stopped on a later
     * pass. Only while the newest node update is at most twice the threshold old; past that the
     * analysis counts as failed.
     */
    pending: string[];
    /**
     * Clear, save or recalc threw, or storage never confirmed the clear of an analysis pending
     * past twice the threshold (the clear is still dispatched on every pass); nothing further
     * done for that analysis.
     */
    failed: string[];
};

export interface IAnalysisTempSweeper {
    sweep(now?: Date): Promise<AnalysisTempSweepResult>;
}
