/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import {
    afterAll,
    beforeAll,
    describe,
    expect,
    it,
} from 'vitest';
import type { AnalysisNode, Node } from '@privateaim/core-kit';
import { NodeType } from '@privateaim/core-kit';
import { ProcessStatus } from '@privateaim/kit';
import { createTestApplication } from '../../../app';
import { createTestNode, createTestProject } from '../../../utils/domains/index.ts';

describe('analysis metadata: node recalc', () => {
    const suite = createTestApplication();

    /** An analysis with one assigned node per given type. */
    async function createAnalysis(types: NodeType[]) {
        const { client } = suite;

        const { data: project } = await client.project.create(createTestProject());
        const nodes: Node[] = [];

        for (const type of types) {
            const { data: node } = await client.node.create(createTestNode({ type }));

            await client.projectNode.create({ nodeId: node.id, projectId: project.id });
            nodes.push(node);
        }

        const { data: analysis } = await client.analysis.create({ projectId: project.id });
        const analysisNodes: AnalysisNode[] = [];

        for (const node of nodes) {
            const { data } = await client.analysisNode.create({ analysisId: analysis.id, nodeId: node.id });

            analysisNodes.push(data);
        }

        return { analysis, analysisNodes };
    }

    async function readAnalysis(id: string) {
        const { data } = await suite.client.analysis.getOne(id);

        return data;
    }

    beforeAll(async () => {
        await suite.setup();
    });

    afterAll(async () => {
        await suite.teardown();
    });

    it('should count an assigned default node', async () => {
        const { analysis } = await createAnalysis([NodeType.DEFAULT]);

        expect(analysis.configurationNodeDefaultValid).toBe(false);
        expect(await readAnalysis(analysis.id)).toMatchObject({
            nodes: 1,
            configurationNodeDefaultValid: true,
            configurationNodeAggregatorValid: false,
            configurationNodesValid: false,
            executionStatus: null,
        });
    });

    it('should recompute the flags after assigning both node types and removing them', async () => {
        const { analysis, analysisNodes: [defaultNode, aggregatorNode] } = await createAnalysis([NodeType.DEFAULT, NodeType.AGGREGATOR]);

        const assigned = await readAnalysis(analysis.id);

        expect(assigned).toMatchObject({
            nodes: 2,
            distributionNodesValid: true,
            configurationNodeDefaultValid: true,
            configurationNodeAggregatorValid: true,
            configurationNodesValid: true,
            executionProgress: 0,
        });
        expect(assigned.nodesApproved).toBeGreaterThanOrEqual(1);

        await suite.client.analysisNode.delete(aggregatorNode.id);

        expect(await readAnalysis(analysis.id)).toMatchObject({
            nodes: 1,
            configurationNodeDefaultValid: true,
            configurationNodeAggregatorValid: false,
            configurationNodesValid: false,
        });

        await suite.client.analysisNode.delete(defaultNode.id);

        expect(await readAnalysis(analysis.id)).toMatchObject({
            nodes: 0,
            configurationNodeDefaultValid: false,
            configurationNodeAggregatorValid: false,
            configurationNodesValid: false,
            executionProgress: 0,
        });
    });

    it.each([
        [ProcessStatus.STARTED, null, ProcessStatus.STARTED],
        [ProcessStatus.EXECUTED, ProcessStatus.STARTED, ProcessStatus.STARTED],
        [ProcessStatus.EXECUTED, ProcessStatus.EXECUTED, ProcessStatus.EXECUTED],
        [ProcessStatus.EXECUTED, ProcessStatus.FAILED, ProcessStatus.FAILED],
    ])('should aggregate the node statuses %s and %s to %s', async (first, second, expected) => {
        const { analysis, analysisNodes } = await createAnalysis([NodeType.DEFAULT, NodeType.AGGREGATOR]);

        await suite.client.analysisNode.update(analysisNodes[0].id, { executionStatus: first });

        if (second) {
            await suite.client.analysisNode.update(analysisNodes[1].id, { executionStatus: second });
        }

        expect((await readAnalysis(analysis.id)).executionStatus).toBe(expected);
    });

    it('should compute executionProgress as average of all nodes', async () => {
        const { analysis, analysisNodes } = await createAnalysis([NodeType.DEFAULT, NodeType.AGGREGATOR]);

        await suite.client.analysisNode.update(analysisNodes[0].id, { executionProgress: 80 });
        await suite.client.analysisNode.update(analysisNodes[1].id, { executionProgress: 40 });

        expect((await readAnalysis(analysis.id)).executionProgress).toBe(60);
    });

    it('should recalc analysis executionProgress correctly under concurrent node updates', async () => {
        const { analysis, analysisNodes } = await createAnalysis([NodeType.DEFAULT, NodeType.AGGREGATOR, NodeType.DEFAULT]);

        await Promise.all(analysisNodes.map((node) => suite.client.analysisNode.update(node.id, {
            executionStatus: ProcessStatus.EXECUTED,
            executionProgress: 100,
        })));

        expect((await readAnalysis(analysis.id)).executionProgress).toBe(100);
    });
});
