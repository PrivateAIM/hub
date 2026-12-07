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
import type { Analysis, AnalysisNode } from '@privateaim/core-kit';
import type { EntityPersistContext } from '@privateaim/server-kit';
import { AnalysisBucketType } from '@privateaim/core-kit';
import { AnalysisTempSweeper } from '../../../../src/core/services/analysis-temp-sweeper/module.ts';
import { createFullAnalysis, createTestAnalysisNode } from '../../../utils/domains/index.ts';
import { FakeAnalysisNodeMetadataRecalculator } from '../entities/analysis-node/fake-metadata-recalculator.ts';
import { FakeAnalysisNodeRepository } from '../entities/analysis-node/fake-repository.ts';
import { FakeAnalysisRepository } from '../entities/analysis/fake-repository.ts';
import { FakeAnalysisStorageManager } from './helpers/index.ts';

class SaveFailingNodeRepository extends FakeAnalysisNodeRepository {
    failSave = false;

    async save(entity: AnalysisNode, ctx?: EntityPersistContext): Promise<AnalysisNode> {
        if (this.failSave) {
            throw new Error('database unavailable');
        }

        return super.save(entity, ctx);
    }
}

const DAY = 86_400_000;
const NOW = new Date('2026-12-07T12:00:00.000Z');

function ago(days: number): string {
    return new Date(NOW.getTime() - days * DAY).toISOString();
}

describe('AnalysisTempSweeper', () => {
    let nodeRepository: SaveFailingNodeRepository;
    let analysisRepository: FakeAnalysisRepository;
    let storageManager: FakeAnalysisStorageManager;
    let recalculator: FakeAnalysisNodeMetadataRecalculator;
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

    function find(analysisId: string) {
        return nodeRepository.getAll().filter((node) => node.analysisId === analysisId);
    }

    beforeEach(() => {
        nodeRepository = new SaveFailingNodeRepository();
        analysisRepository = new FakeAnalysisRepository();
        storageManager = new FakeAnalysisStorageManager();
        recalculator = new FakeAnalysisNodeMetadataRecalculator(analysisRepository);
        sweeper = new AnalysisTempSweeper({
            analysisNodeRepository: nodeRepository,
            analysisRepository,
            storageManager,
            recalculator,
            thresholdDays: 7,
        });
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
            failed: [],
        });
    });

    it('should clear an all-idle analysis inside the window', async () => {
        const analysisId = seedAnalysis([
            { executionStatus: ProcessStatus.EXECUTED, updatedAt: ago(10) },
            { executionStatus: ProcessStatus.FAILED, updatedAt: ago(10) },
        ]);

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
        const second = seedAnalysis([{ executionStatus: ProcessStatus.EXECUTED, updatedAt: ago(10) }]);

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

    it('should only clear an executed analysis with a node stuck at null', async () => {
        const analysisId = seedAnalysis([
            { executionStatus: ProcessStatus.EXECUTED, updatedAt: ago(10) },
            { executionStatus: null, updatedAt: ago(10) },
        ], { executionStatus: ProcessStatus.EXECUTED });

        const result = await sweeper.sweep(NOW);

        expect(storageManager.clearCalls).toEqual([{ analysisId, options: { type: AnalysisBucketType.TEMP } }]);
        expect(find(analysisId).map((node) => node.executionStatus).sort()).toEqual([
            ProcessStatus.EXECUTED,
            null,
        ]);
        expect(recalculator.getCallCount()).toEqual(0);
        expect(result).toEqual({
            cleared: [analysisId],
            stopped: [],
            failed: [],
        });
    });

    it('should skip an executed analysis older than twice the threshold', async () => {
        seedAnalysis([
            { executionStatus: ProcessStatus.EXECUTED, updatedAt: ago(15) },
            { executionStatus: null, updatedAt: ago(15) },
        ], { executionStatus: ProcessStatus.EXECUTED });

        const result = await sweeper.sweep(NOW);

        expect(storageManager.clearCalls).toEqual([]);
        expect(result.cleared).toEqual([]);
        expect(result.stopped).toEqual([]);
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
            failed: [],
        });
    });
});
