/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { AnalysisNode } from '@privateaim/core-kit';
import { AnalysisBucketType, DomainType } from '@privateaim/core-kit';
import { ProcessStatus, aggregateProcessStatus } from '@privateaim/kit';
import type { Logger } from '@privateaim/server-kit';
import { LogFlag } from '@privateaim/telemetry-kit';
import type { IAnalysisBucketFileRepository } from '../../entities/analysis-bucket-file/types.ts';
import { ANALYSIS_NODE_IDLE_EXECUTION_STATUSES } from '../../entities/analysis-node/constants.ts';
import type { IAnalysisNodeMetadataRecalculator, IAnalysisNodeRepository } from '../../entities/analysis-node/types.ts';
import type { IAnalysisRepository } from '../../entities/analysis/types.ts';
import type { IAnalysisStorageManager } from '../analysis-storage-manager/types.ts';
import type { AnalysisTempSweepResult, AnalysisTempSweeperContext, IAnalysisTempSweeper } from './types.ts';

const DAY_MS = 86_400_000;

export class AnalysisTempSweeper implements IAnalysisTempSweeper {
    protected analysisNodeRepository: IAnalysisNodeRepository;

    protected analysisBucketFileRepository: Pick<IAnalysisBucketFileRepository, 'existsInBucket'>;

    protected analysisRepository: Pick<IAnalysisRepository, 'findOneById'>;

    protected storageManager: Pick<IAnalysisStorageManager, 'clear'>;

    protected recalculator: Pick<IAnalysisNodeMetadataRecalculator, 'recalc'>;

    protected thresholdMs: number;

    protected logger?: Logger;

    constructor(ctx: AnalysisTempSweeperContext) {
        this.analysisNodeRepository = ctx.analysisNodeRepository;
        this.analysisBucketFileRepository = ctx.analysisBucketFileRepository;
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
            pending: [],
            failed: [],
        };

        const staleBefore = now.getTime() - this.thresholdMs;
        const candidates = await this.analysisNodeRepository.findStaleAnalyses(new Date(staleBefore));
        const skipBefore = now.getTime() - 2 * this.thresholdMs;

        for (const { analysisId, lastUpdatedAt } of candidates) {
            try {
                const analysis = await this.analysisRepository.findOneById(analysisId);

                // deleted since the query, or never distributed: TEMP is empty and no node ran.
                if (!analysis || analysis.distributionStatus !== ProcessStatus.EXECUTED) {
                    continue;
                }

                const nodes = await this.analysisNodeRepository.findManyBy({ analysisId });

                // the candidates are a snapshot: a node that wrote since then resumed the analysis.
                const isFresh = (node: AnalysisNode) => new Date(node.updatedAt).getTime() >= staleBefore;

                const resumed = nodes.some(isFresh);

                if (resumed) {
                    continue;
                }

                const isActive = (node: AnalysisNode) => !ANALYSIS_NODE_IDLE_EXECUTION_STATUSES.includes(node.executionStatus);

                const hasActive = nodes.some(isActive);

                if (!hasActive && lastUpdatedAt.getTime() < skipBefore) {
                    continue;
                }

                // clear() resolves on publish; the mirror empties only once storage finished
                // the clear, so stop the nodes only when it held no TEMP file before this clear.
                const confirmed = !hasActive ||
                    !(await this.analysisBucketFileRepository.existsInBucket(analysisId, AnalysisBucketType.TEMP));

                await this.storageManager.clear(analysisId, { type: AnalysisBucketType.TEMP });

                if (!hasActive) {
                    // repairs a recalc that failed after an earlier pass stopped the nodes.
                    const executionStatus = aggregateProcessStatus(nodes.map((node) => node.executionStatus));

                    if (analysis.executionStatus !== executionStatus) {
                        await this.recalculator.recalc(analysisId);
                    }

                    this.logCleared(result, analysisId);

                    continue;
                }

                if (!confirmed) {
                    // the nodes do not write while the analysis waits, so lastUpdatedAt stays
                    // fixed and ages one threshold past its first pass: by then the clear
                    // failed, its event was lost or the mirror holds rows storage does not
                    // know. Fail the pass, so the run alerts (stateless: an analysis already
                    // that old at its first pass, e.g. after rollout, fails at once).
                    if (lastUpdatedAt.getTime() < skipBefore) {
                        result.failed.push(analysisId);
                        this.logger?.error('Storage never confirmed the TEMP bucket clear of stale analysis, its nodes stay unstopped', {
                            [LogFlag.REF_TYPE]: DomainType.ANALYSIS,
                            [LogFlag.REF_ID]: analysisId,
                        });

                        continue;
                    }

                    result.pending.push(analysisId);
                    this.logger?.info('Cleared TEMP bucket of stale analysis, stopping its nodes once storage confirms', {
                        [LogFlag.REF_TYPE]: DomainType.ANALYSIS,
                        [LogFlag.REF_ID]: analysisId,
                    });

                    continue;
                }

                // `save()` writes every column that differs from the stored row, and rows read
                // before the clear may be stale: re-read and stop only the nodes that are still
                // unfinished, and none if a node resumed the analysis during the clear.
                const current = await this.analysisNodeRepository.findManyBy({ analysisId });
                const active = current.filter(isActive);
                const resumedSince = current.some(isFresh);

                if (active.length === 0 || resumedSince) {
                    this.logCleared(result, analysisId);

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

    protected logCleared(result: AnalysisTempSweepResult, analysisId: string): void {
        result.cleared.push(analysisId);
        this.logger?.info('Cleared TEMP bucket of stale analysis', {
            [LogFlag.REF_TYPE]: DomainType.ANALYSIS,
            [LogFlag.REF_ID]: analysisId,
        });
    }
}
