/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { ProcessStatus } from '@privateaim/kit';
import { randomUUID } from 'node:crypto';
import {
    beforeEach,
    describe,
    expect,
    it,
} from 'vitest';
import type {
    Analysis,
    AnalysisBucketFile,
    AnalysisNode,
} from '@privateaim/core-kit';
import { AnalysisBucketType, DomainType } from '@privateaim/core-kit';
import { LogFlag } from '@privateaim/telemetry-kit';
import { AnalysisNodeMetadataRecalculator } from '../../../../src/core/entities/analysis-node/recalculator.ts';
import type { IAnalysisNodeMetadataRecalculator } from '../../../../src/core/entities/analysis-node/types.ts';
import { AnalysisTempSweeper } from '../../../../src/core/services/analysis-temp-sweeper/module.ts';
import { createFullAnalysis, createTestAnalysisNode } from '../../../utils/domains/index.ts';
import { FakeAnalysisBucketFileRepository } from '../entities/analysis-bucket-file/fake-repository.ts';
import { FakeAnalysisNodeMetadataRecalculator } from '../entities/analysis-node/fake-metadata-recalculator.ts';
import { FakeAnalysisNodeRepository } from '../entities/analysis-node/fake-repository.ts';
import { FakeAnalysisRepository } from '../entities/analysis/fake-repository.ts';
import { FakeLogger } from '../../app/aggregators/fake-logger.ts';
import { FakeAnalysisStorageManager } from './helpers/index.ts';

class ScriptedNodeRepository extends FakeAnalysisNodeRepository {
    failSave = false;

    /** Runs after the candidate query, before the per-analysis reads. */
    afterStaleQuery: (() => Promise<void>) | undefined;

    async findStaleAnalyses(before: Date) {
        const result = await super.findStaleAnalyses(before);

        await this.afterStaleQuery?.();

        return result;
    }

    async save(entity: AnalysisNode): Promise<AnalysisNode> {
        if (this.failSave) {
            throw new Error('database unavailable');
        }

        return super.save(entity);
    }
}

const DAY = 86_400_000;
const NOW = new Date('2026-12-07T12:00:00.000Z');

function ago(days: number): string {
    return new Date(NOW.getTime() - days * DAY).toISOString();
}

describe('AnalysisTempSweeper', () => {
    let nodeRepository: ScriptedNodeRepository;
    let fileRepository: FakeAnalysisBucketFileRepository;
    let analysisRepository: FakeAnalysisRepository;
    let storageManager: FakeAnalysisStorageManager;
    let recalculator: FakeAnalysisNodeMetadataRecalculator;
    let logger: FakeLogger;
    let sweeper: AnalysisTempSweeper;

    function seedAnalysis(
        nodes: Partial<AnalysisNode>[],
        analysis: Partial<Analysis> = {},
    ): string {
        const analysisId = randomUUID();

        analysisRepository.seed(createFullAnalysis({
            distributionStatus: ProcessStatus.EXECUTED,
            executionStatus: ProcessStatus.STARTED,
            ...analysis,
            id: analysisId,
        }));

        for (const node of nodes) {
            nodeRepository.seed(createTestAnalysisNode({
                ...node,
                id: randomUUID(),
                analysisId,
            }));
        }

        return analysisId;
    }

    /** A row of core's mirror of the analysis' bucket of the given type. */
    function seedFile(analysisId: string, type: AnalysisBucketType = AnalysisBucketType.TEMP): AnalysisBucketFile {
        const analysis = createFullAnalysis({ id: analysisId });
        const now = new Date().toISOString();
        const analysisBucketId = randomUUID();
        const bucketId = randomUUID();

        return fileRepository.seed({
            id: randomUUID(),
            path: 'state.bin',
            root: false,
            createdAt: now,
            updatedAt: now,
            bucketId,
            bucketFileId: randomUUID(),
            analysisBucketId,
            analysisBucket: {
                id: analysisBucketId,
                type,
                bucketId,
                analysisId,
                analysis,
                realmId: analysis.realmId,
                createdAt: now,
                updatedAt: now,
            },
            analysisId,
            analysis,
            realmId: analysis.realmId,
            clientId: null,
            userId: null,
            robotId: null,
        });
    }

    function find(analysisId: string) {
        return nodeRepository.getAll().filter((node) => node.analysisId === analysisId);
    }

    function createSweeper(nodeRecalculator: Pick<IAnalysisNodeMetadataRecalculator, 'recalc'>) {
        return new AnalysisTempSweeper({
            analysisNodeRepository: nodeRepository,
            analysisBucketFileRepository: fileRepository,
            analysisRepository,
            storageManager,
            recalculator: nodeRecalculator,
            thresholdDays: 7,
            logger,
        });
    }

    beforeEach(() => {
        nodeRepository = new ScriptedNodeRepository();
        fileRepository = new FakeAnalysisBucketFileRepository();
        analysisRepository = new FakeAnalysisRepository();
        storageManager = new FakeAnalysisStorageManager();
        recalculator = new FakeAnalysisNodeMetadataRecalculator(analysisRepository);
        logger = new FakeLogger();
        sweeper = createSweeper(recalculator);
    });

    it('should clear TEMP and stop a node stuck at null', async () => {
        const analysisId = seedAnalysis([
            { executionStatus: ProcessStatus.EXECUTED, updatedAt: ago(10) },
            { executionStatus: null, updatedAt: ago(10) },
        ]);

        const result = await sweeper.sweep(NOW);

        expect(storageManager.clearCalls).toEqual([{ analysisId, options: { type: AnalysisBucketType.TEMP } }]);

        const nodes = find(analysisId);

        expect(nodes.find((node) => node.executionStatus === null)).toBeUndefined();
        expect(nodes.map((node) => node.executionStatus).sort()).toEqual([
            ProcessStatus.EXECUTED,
            ProcessStatus.STOPPED,
        ]);
        expect(recalculator.getCalls()).toEqual([analysisId]);
        expect(result.stopped).toEqual([analysisId]);
        expect(result.cleared).toEqual([]);
        expect(result.failed).toEqual([]);
    });

    it('should stop only the execution status', async () => {
        const analysisId = seedAnalysis([
            {
                executionStatus: ProcessStatus.STARTED,
                executionProgress: 40,
                updatedAt: ago(10),
            },
        ]);

        await sweeper.sweep(NOW);

        const [node] = find(analysisId);

        expect(node.executionStatus).toEqual(ProcessStatus.STOPPED);
        expect(node.executionProgress).toEqual(40);
    });

    it('should leave an analysis with recent activity untouched', async () => {
        seedAnalysis([
            { executionStatus: ProcessStatus.EXECUTED, updatedAt: ago(10) },
            { executionStatus: null, updatedAt: ago(1) },
        ]);

        const result = await sweeper.sweep(NOW);

        expect(storageManager.clearCalls).toEqual([]);
        expect(recalculator.getCallCount()).toEqual(0);
        expect(nodeRepository.getAll().map((node) => node.executionStatus).sort()).toEqual([
            ProcessStatus.EXECUTED,
            null,
        ]);
        expect(result).toEqual({
            cleared: [],
            stopped: [],
            pending: [],
            failed: [],
        });
    });

    it('should clear an all-idle analysis inside the window', async () => {
        const analysisId = seedAnalysis([
            { executionStatus: ProcessStatus.EXECUTED, updatedAt: ago(10) },
            { executionStatus: ProcessStatus.FAILED, updatedAt: ago(10) },
        ], { executionStatus: ProcessStatus.FAILED });

        const result = await sweeper.sweep(NOW);

        expect(result.cleared).toEqual([analysisId]);
        expect(result.stopped).toEqual([]);
        expect(storageManager.clearCalls).toHaveLength(1);
        expect(find(analysisId).map((node) => node.executionStatus).sort()).toEqual([
            ProcessStatus.EXECUTED,
            ProcessStatus.FAILED,
        ]);
        expect(recalculator.getCallCount()).toEqual(0);
    });

    it('should skip an all-idle analysis older than twice the threshold', async () => {
        seedAnalysis([{ executionStatus: ProcessStatus.EXECUTED, updatedAt: ago(15) }]);

        const result = await sweeper.sweep(NOW);

        expect(storageManager.clearCalls).toEqual([]);
        expect(result.cleared).toEqual([]);
    });

    it('should mark nothing when the clear fails', async () => {
        const analysisId = seedAnalysis([{ executionStatus: null, updatedAt: ago(10) }]);

        storageManager.failOn.add(analysisId);

        const result = await sweeper.sweep(NOW);

        expect(result.failed).toEqual([analysisId]);
        expect(result.stopped).toEqual([]);
        expect(find(analysisId)[0].executionStatus).toBeNull();
        expect(recalculator.getCallCount()).toEqual(0);
    });

    it('should continue with the next analysis after one fails', async () => {
        const first = seedAnalysis([{ executionStatus: null, updatedAt: ago(10) }]);
        const second = seedAnalysis([{ executionStatus: null, updatedAt: ago(10) }]);

        storageManager.failOn.add(first);

        const result = await sweeper.sweep(NOW);

        expect(result.failed).toEqual([first]);
        expect(result.stopped).toEqual([second]);
    });

    it('should still clear and stop an unfinished node older than twice the threshold', async () => {
        const analysisId = seedAnalysis([{ executionStatus: null, updatedAt: ago(20) }]);

        const result = await sweeper.sweep(NOW);

        expect(result.stopped).toEqual([analysisId]);
        expect(find(analysisId)[0].executionStatus).toEqual(ProcessStatus.STOPPED);
    });

    it('should report a failed save after the clear and continue', async () => {
        const first = seedAnalysis([{ executionStatus: null, updatedAt: ago(10) }]);
        const second = seedAnalysis(
            [{ executionStatus: ProcessStatus.EXECUTED, updatedAt: ago(10) }],
            { executionStatus: ProcessStatus.EXECUTED },
        );

        nodeRepository.failSave = true;

        const result = await sweeper.sweep(NOW);

        expect(result.failed).toEqual([first]);
        expect(result.cleared).toEqual([second]);
        expect(recalculator.getCallCount()).toEqual(0);
    });

    it('should not overwrite a node that became idle during the clear', async () => {
        const analysisId = seedAnalysis([
            {
                executionStatus: ProcessStatus.STARTED,
                executionProgress: 10,
                updatedAt: ago(10),
            },
        ]);

        storageManager.onClear = async () => {
            const [row] = find(analysisId);

            await nodeRepository.save({
                ...row,
                executionStatus: ProcessStatus.EXECUTED,
                executionProgress: 100,
            });
        };

        const result = await sweeper.sweep(NOW);

        const [node] = find(analysisId);

        expect(node.executionStatus).toEqual(ProcessStatus.EXECUTED);
        expect(node.executionProgress).toEqual(100);
        expect(result.cleared).toEqual([analysisId]);
        expect(recalculator.getCallCount()).toEqual(0);
    });

    it('should not stop an analysis whose node resumed during the clear', async () => {
        const analysisId = seedAnalysis([
            { executionStatus: ProcessStatus.EXECUTED, updatedAt: ago(10) },
            { executionStatus: null, updatedAt: ago(10) },
        ]);

        storageManager.onClear = async () => {
            const row = find(analysisId).find((node) => node.executionStatus === null);

            await nodeRepository.save({
                ...row,
                executionStatus: ProcessStatus.STARTED,
                updatedAt: NOW.toISOString(),
            });
        };

        const result = await sweeper.sweep(NOW);

        expect(find(analysisId).map((node) => node.executionStatus).sort()).toEqual([
            ProcessStatus.EXECUTED,
            ProcessStatus.STARTED,
        ]);
        expect(recalculator.getCallCount()).toEqual(0);
        expect(result.cleared).toEqual([analysisId]);
        expect(result.stopped).toEqual([]);
    });

    it('should stop unstarted nodes of a stale analysis with finished ones', async () => {
        const analysisId = seedAnalysis([
            { executionStatus: ProcessStatus.EXECUTED, updatedAt: ago(10) },
            { executionStatus: null, updatedAt: ago(10) },
            { executionStatus: null, updatedAt: ago(10) },
        ], { executionStatus: ProcessStatus.EXECUTED });

        const result = await createSweeper(new AnalysisNodeMetadataRecalculator({
            analysisRepository,
            analysisNodeRepository: nodeRepository,
            config: { env: 'test', skipAnalysisApproval: true },
        })).sweep(NOW);

        expect(storageManager.clearCalls).toEqual([{ analysisId, options: { type: AnalysisBucketType.TEMP } }]);
        expect(find(analysisId).map((node) => node.executionStatus).sort()).toEqual([
            ProcessStatus.EXECUTED,
            ProcessStatus.STOPPED,
            ProcessStatus.STOPPED,
        ]);
        expect(analysisRepository.getAll()[0].executionStatus).toEqual(ProcessStatus.STOPPED);
        expect(result).toEqual({
            cleared: [],
            stopped: [analysisId],
            pending: [],
            failed: [],
        });
    });

    it('should only clear an analysis whose nodes all finished', async () => {
        const analysisId = seedAnalysis([
            { executionStatus: ProcessStatus.EXECUTED, updatedAt: ago(10) },
            { executionStatus: ProcessStatus.EXECUTED, updatedAt: ago(10) },
        ], { executionStatus: ProcessStatus.EXECUTED });

        const result = await sweeper.sweep(NOW);

        expect(storageManager.clearCalls).toEqual([{ analysisId, options: { type: AnalysisBucketType.TEMP } }]);
        expect(find(analysisId).map((node) => node.executionStatus)).toEqual([
            ProcessStatus.EXECUTED,
            ProcessStatus.EXECUTED,
        ]);
        expect(recalculator.getCallCount()).toEqual(0);
        expect(result).toEqual({
            cleared: [analysisId],
            stopped: [],
            pending: [],
            failed: [],
        });
    });

    it('should skip an analysis that was never distributed', async () => {
        const analysisId = seedAnalysis([
            { executionStatus: null, updatedAt: ago(10) },
            { executionStatus: null, updatedAt: ago(10) },
        ], { distributionStatus: null, executionStatus: null });

        const result = await sweeper.sweep(NOW);

        expect(storageManager.clearCalls).toEqual([]);
        expect(find(analysisId).map((node) => node.executionStatus)).toEqual([null, null]);
        expect(recalculator.getCallCount()).toEqual(0);
        expect(result).toEqual({
            cleared: [],
            stopped: [],
            pending: [],
            failed: [],
        });
    });

    it('should skip an analysis deleted after the query', async () => {
        const analysisId = randomUUID();

        nodeRepository.seed(createTestAnalysisNode({
            id: randomUUID(),
            analysisId,
            executionStatus: null,
            updatedAt: ago(10),
        }));

        const result = await sweeper.sweep(NOW);

        expect(storageManager.clearCalls).toEqual([]);
        expect(find(analysisId)[0].executionStatus).toBeNull();
        expect(result).toEqual({
            cleared: [],
            stopped: [],
            pending: [],
            failed: [],
        });
    });

    it('should clear but not stop while the mirror holds TEMP files', async () => {
        const analysisId = seedAnalysis([{ executionStatus: ProcessStatus.STARTED, updatedAt: ago(10) }]);

        seedFile(analysisId);

        const result = await sweeper.sweep(NOW);

        expect(storageManager.clearCalls).toEqual([{ analysisId, options: { type: AnalysisBucketType.TEMP } }]);
        expect(find(analysisId)[0].executionStatus).toEqual(ProcessStatus.STARTED);
        expect(recalculator.getCallCount()).toEqual(0);
        expect(result).toEqual({
            cleared: [],
            stopped: [],
            pending: [analysisId],
            failed: [],
        });
    });

    it('should stop when only other buckets hold files', async () => {
        const analysisId = seedAnalysis([{ executionStatus: null, updatedAt: ago(10) }]);

        seedFile(analysisId, AnalysisBucketType.CODE);
        seedFile(analysisId, AnalysisBucketType.RESULT);

        const result = await sweeper.sweep(NOW);

        expect(result.stopped).toEqual([analysisId]);
        expect(result.pending).toEqual([]);
        expect(find(analysisId)[0].executionStatus).toEqual(ProcessStatus.STOPPED);
    });

    it('should keep a pending analysis pending at exactly twice the threshold', async () => {
        const analysisId = seedAnalysis([{ executionStatus: ProcessStatus.STARTED, updatedAt: ago(14) }]);

        seedFile(analysisId);

        const result = await sweeper.sweep(NOW);

        expect(result.pending).toEqual([analysisId]);
        expect(result.failed).toEqual([]);
        expect(logger.entries.filter((entry) => entry.level === 'error')).toEqual([]);
    });

    it('should escalate a pending analysis older than twice the threshold', async () => {
        const analysisId = seedAnalysis([{ executionStatus: ProcessStatus.STARTED, updatedAt: ago(15) }]);

        seedFile(analysisId);

        const result = await sweeper.sweep(NOW);

        // the clear is still dispatched: storage may confirm it before the next pass.
        expect(storageManager.clearCalls).toEqual([{ analysisId, options: { type: AnalysisBucketType.TEMP } }]);
        expect(find(analysisId)[0].executionStatus).toEqual(ProcessStatus.STARTED);
        expect(recalculator.getCallCount()).toEqual(0);
        expect(result).toEqual({
            cleared: [],
            stopped: [],
            pending: [],
            failed: [analysisId],
        });

        const errors = logger.entries.filter((entry) => entry.level === 'error');

        expect(errors).toHaveLength(1);
        expect(errors[0].message).toContain('never confirmed');
        expect(errors[0].message).not.toContain(analysisId);
        expect(errors[0].meta).toMatchObject({
            [LogFlag.REF_TYPE]: DomainType.ANALYSIS,
            [LogFlag.REF_ID]: analysisId,
        });
    });

    it('should stop an escalated analysis once storage confirmed the clear', async () => {
        const analysisId = seedAnalysis([{ executionStatus: null, updatedAt: ago(15) }]);
        const file = seedFile(analysisId);

        const first = await sweeper.sweep(NOW);

        expect(first.failed).toEqual([analysisId]);

        // CLEARING_FINISHED: the storage aggregator removes the mirror rows.
        await fileRepository.removeMany([file]);

        const second = await sweeper.sweep(new Date(NOW.getTime() + DAY));

        expect(second.stopped).toEqual([analysisId]);
        expect(second.failed).toEqual([]);
        expect(find(analysisId)[0].executionStatus).toEqual(ProcessStatus.STOPPED);
    });

    it('should stop on the pass after storage confirmed the clear', async () => {
        const analysisId = seedAnalysis([{ executionStatus: null, updatedAt: ago(10) }]);
        const file = seedFile(analysisId);

        const first = await sweeper.sweep(NOW);

        expect(first.pending).toEqual([analysisId]);
        expect(find(analysisId)[0].executionStatus).toBeNull();

        // CLEARING_FINISHED: the storage aggregator removes the mirror rows.
        await fileRepository.removeMany([file]);

        const second = await sweeper.sweep(new Date(NOW.getTime() + DAY));

        expect(second.stopped).toEqual([analysisId]);
        expect(second.pending).toEqual([]);
        expect(storageManager.clearCalls).toHaveLength(2);
        expect(find(analysisId)[0].executionStatus).toEqual(ProcessStatus.STOPPED);
        expect(recalculator.getCalls()).toEqual([analysisId]);
    });

    it('should skip an analysis whose node resumed after candidate selection', async () => {
        const analysisId = seedAnalysis([
            { executionStatus: ProcessStatus.STARTED, updatedAt: ago(10) },
            { executionStatus: null, updatedAt: ago(10) },
        ]);

        // the node reports progress
        nodeRepository.afterStaleQuery = async () => {
            const [row] = find(analysisId);

            await nodeRepository.save({ ...row, updatedAt: NOW.toISOString() });
        };

        const result = await sweeper.sweep(NOW);

        expect(storageManager.clearCalls).toEqual([]);
        expect(recalculator.getCallCount()).toEqual(0);
        expect(find(analysisId).some((node) => node.executionStatus === ProcessStatus.STOPPED)).toBe(false);
        expect(result).toEqual({
            cleared: [],
            stopped: [],
            pending: [],
            failed: [],
        });
    });

    it('should repair the status of an analysis whose nodes are all idle', async () => {
        const analysisId = seedAnalysis([
            { executionStatus: ProcessStatus.STOPPED, updatedAt: ago(10) },
            { executionStatus: ProcessStatus.EXECUTED, updatedAt: ago(10) },
        ], { executionStatus: ProcessStatus.STARTED });

        const result = await sweeper.sweep(NOW);

        expect(result.cleared).toEqual([analysisId]);
        expect(storageManager.clearCalls).toHaveLength(1);
        expect(recalculator.getCalls()).toEqual([analysisId]);
    });

    it('should repair the status of an analysis whose status is null', async () => {
        const analysisId = seedAnalysis(
            [{ executionStatus: ProcessStatus.STOPPED, updatedAt: ago(10) }],
            { executionStatus: null },
        );

        await sweeper.sweep(NOW);

        expect(recalculator.getCalls()).toEqual([analysisId]);
    });

    it('should repair a finished status that contradicts the idle nodes', async () => {
        const analysisId = seedAnalysis([
            { executionStatus: ProcessStatus.EXECUTED, updatedAt: ago(10) },
            { executionStatus: ProcessStatus.STOPPED, updatedAt: ago(10) },
        ], { executionStatus: ProcessStatus.EXECUTED });

        await sweeper.sweep(NOW);

        expect(recalculator.getCalls()).toEqual([analysisId]);
    });
});
