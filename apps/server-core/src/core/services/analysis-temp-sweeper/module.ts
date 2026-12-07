/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { AnalysisNode } from '@privateaim/core-kit';
import { AnalysisBucketType, DomainType } from '@privateaim/core-kit';
import { ProcessStatus } from '@privateaim/kit';
import type { Logger } from '@privateaim/server-kit';
import { LogFlag } from '@privateaim/telemetry-kit';
import { ANALYSIS_NODE_IDLE_EXECUTION_STATUSES } from '../../entities/analysis-node/constants.ts';
import type { IAnalysisNodeMetadataRecalculator, IAnalysisNodeRepository } from '../../entities/analysis-node/types.ts';
import type { IAnalysisRepository } from '../../entities/analysis/types.ts';
import type { IAnalysisStorageManager } from '../analysis-storage-manager/types.ts';
import type { AnalysisTempSweepResult, AnalysisTempSweeperContext, IAnalysisTempSweeper } from './types.ts';

const DAY_MS = 86_400_000;

export class AnalysisTempSweeper implements IAnalysisTempSweeper {
    protected analysisNodeRepository: IAnalysisNodeRepository;

    protected analysisRepository: Pick<IAnalysisRepository, 'findOneById'>;

    protected storageManager: Pick<IAnalysisStorageManager, 'clear'>;

    protected recalculator: Pick<IAnalysisNodeMetadataRecalculator, 'recalc'>;

    protected thresholdMs: number;

    protected logger?: Logger;

    constructor(ctx: AnalysisTempSweeperContext) {
        this.analysisNodeRepository = ctx.analysisNodeRepository;
        this.analysisRepository = ctx.analysisRepository;
        this.storageManager = ctx.storageManager;
        this.recalculator = ctx.recalculator;
        this.thresholdMs = ctx.thresholdDays * DAY_MS;
        this.logger = ctx.logger;
    }

    async sweep(now: Date = new Date()): Promise<AnalysisTempSweepResult> {
        const result: AnalysisTempSweepResult = {
            cleared: [],
            stopped: [],
            failed: [],
        };

        const candidates = await this.analysisNodeRepository.findStaleAnalyses(
            new Date(now.getTime() - this.thresholdMs),
        );
        const skipBefore = now.getTime() - 2 * this.thresholdMs;

        for (const { analysisId, lastUpdatedAt } of candidates) {
            try {
                const analysis = await this.analysisRepository.findOneById(analysisId);

                // deleted since the query, or never distributed: TEMP is empty and no node ran.
                if (!analysis || analysis.distributionStatus !== ProcessStatus.EXECUTED) {
                    continue;
                }

                // a finished analysis is only cleared: stopping a node stuck at null would
                // let the recalc relabel it stopped.
                const finished = analysis.executionStatus === ProcessStatus.EXECUTED;

                const nodes = await this.analysisNodeRepository.findManyBy({ analysisId });
                const isActive = (node: AnalysisNode) => !ANALYSIS_NODE_IDLE_EXECUTION_STATUSES.includes(node.executionStatus);

                const hasActive = !finished && nodes.some(isActive);

                if (!hasActive && lastUpdatedAt.getTime() < skipBefore) {
                    continue;
                }

                await this.storageManager.clear(analysisId, { type: AnalysisBucketType.TEMP });

                // `save()` writes every column that differs from the stored row, and rows read
                // before the clear may be stale: re-read and stop only the nodes that are still
                // unfinished.
                const active = finished ?
                    [] :
                    (await this.analysisNodeRepository.findManyBy({ analysisId })).filter(isActive);

                if (active.length === 0) {
                    result.cleared.push(analysisId);
                    this.logger?.info('Cleared TEMP bucket of stale analysis', {
                        [LogFlag.REF_TYPE]: DomainType.ANALYSIS,
                        [LogFlag.REF_ID]: analysisId,
                    });

                    continue;
                }

                for (const node of active) {
                    this.analysisNodeRepository.merge(node, { executionStatus: ProcessStatus.STOPPED });
                    await this.analysisNodeRepository.save(node);
                }

                await this.recalculator.recalc(analysisId);

                result.stopped.push(analysisId);
                this.logger?.info(`Cleared TEMP bucket of stale analysis and stopped ${active.length} unfinished nodes`, {
                    [LogFlag.REF_TYPE]: DomainType.ANALYSIS,
                    [LogFlag.REF_ID]: analysisId,
                });
            } catch (e) {
                result.failed.push(analysisId);
                this.logger?.error('Failed to sweep TEMP bucket of stale analysis', {
                    [LogFlag.REF_TYPE]: DomainType.ANALYSIS,
                    [LogFlag.REF_ID]: analysisId,
                    error: Error.isError(e) ? e.message : String(e),
                });
            }
        }

        return result;
    }
}
