/*
 * Copyright (c) 2021-2024.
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
import { ProcessStatus } from '@privateaim/kit';
import type { Analysis, Node } from '@privateaim/core-kit';
import { LogLevel } from '@privateaim/telemetry-kit';
import {
    createTestNode,
    createTestProject,
} from '../../utils/domains';
import { createTestApplication } from '../../app';

describe('controllers > analysis-node-log', () => {
    const telemetryQueries: string[] = [];

    const suite = createTestApplication({
        telemetryHandlers: {
            'POST /logs': () => ({ data: {}, meta: {} }),
            'GET /logs': (req) => {
                telemetryQueries.push(decodeURIComponent(req.url));

                return { data: [{ message: 'hello from the node', level: 'info' }], meta: { total: 1 } };
            },
            'DELETE /logs': (req) => {
                telemetryQueries.push(decodeURIComponent(req.url));

                return undefined;
            },
        },
    });

    let analysis : Analysis | undefined;
    let node : Node | undefined;

    beforeAll(async () => {
        await suite.setup();
    });

    afterAll(async () => {
        analysis = undefined;
        node = undefined;

        await suite.teardown();
    });

    it('should create resource', async () => {
        const { client } = suite;

        const { data: project } = await client.project.create(createTestProject());
        const { data: nodeRecord } = await client.node.create(createTestNode());

        node = nodeRecord;

        await client.projectNode.create({
            nodeId: node.id,
            projectId: project.id,
        });

        const { data: analysisRecord } = await client.analysis.create({ projectId: project.id });

        analysis = analysisRecord;

        await client.analysisNode.create({
            analysisId: analysis.id,
            nodeId: node.id,
        });

        const { data: entity } = await client.analysisNodeLog.create({
            analysisId: analysis!.id,
            nodeId: node!.id,
            status: ProcessStatus.FAILED,
            level: LogLevel.ERROR,
            message: 'Analysis has been forcefully terminated.',
            labels: { foo: 'bar' },
        });

        expect(entity.labels).toMatchObject({
            foo: 'bar',
            analysisId: analysis.id,
            nodeId: node.id,
            status: ProcessStatus.FAILED,
        });
    });

    it('should read collection', async () => {
        const { client } = suite;

        const response = await client.analysisNodeLog
            .getMany({
                filters: {
                    analysisId: analysis!.id,
                    nodeId: node!.id,
                },
            });

        expect(response.data.map((log) => log.message)).toEqual(['hello from the node']);
        expect(response.meta.total).toBe(1);
        expect(telemetryQueries).toHaveLength(1);
        expect(telemetryQueries[0]).toContain(analysis!.id);
        expect(telemetryQueries[0]).toContain(node!.id);
    });

    it('should delete resource', async () => {
        const { client } = suite;

        await client.analysisNodeLog.delete({
            filters: {
                analysisId: analysis!.id,
                nodeId: node!.id,
            },
        });

        expect(telemetryQueries).toHaveLength(2);
        expect(telemetryQueries[1]).toContain(analysis!.id);
        expect(telemetryQueries[1]).toContain(node!.id);
    });
});
