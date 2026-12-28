/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { randomUUID } from 'node:crypto';
import { faker } from '@faker-js/faker';
import { NodeType } from '@privateaim/core-kit';
import { PermissionName } from '@privateaim/kit';
import { createAdminAuthorizationHeader, createRestrictedAccessToken } from '@privateaim/server-test-kit';
import { and, eq, gte } from '@rapiq/core';
import {
    afterAll,
    beforeAll,
    describe,
    expect,
    it,
} from 'vitest';
import { AnalysisEntity, NodeEntity, ProjectEntity } from '../../../src/adapters/database/index.ts';
import { createTestApplication } from '../../app';
import { createTestProject } from '../../utils/domains';

const DAY = '2026-03-02T00:00:00.000Z';
const NEXT_DAY = '2026-03-03T00:00:00.000Z';
const SINCE = '2026-03-01T00:00:00.000Z';

describe('entity statistics', () => {
    const suite = createTestApplication();
    const version = randomUUID().slice(0, 8);

    let baseURL: string;
    let authorization: string;
    let projectId: string;

    beforeAll(async () => {
        await suite.setup();

        baseURL = suite.client.getBaseURL().replace(/\/+$/, '');
        authorization = await createAdminAuthorizationHeader();

        const { client, dataSource } = suite;
        const { data: project } = await client.project.create(createTestProject());

        projectId = project.id;
        await dataSource.getRepository(ProjectEntity).update(projectId, { createdAt: DAY });

        for (const createdAt of [DAY, DAY, NEXT_DAY]) {
            const { data: analysis } = await client.analysis.create({ projectId });

            await dataSource.getRepository(AnalysisEntity).update(analysis.id, { createdAt });
        }

        for (const data of [
            { online: true, type: NodeType.DEFAULT },
            { online: true, type: NodeType.DEFAULT },
            { online: false, type: NodeType.AGGREGATOR },
        ]) {
            const { data: node } = await client.node.create({ name: faker.string.alpha({ length: 16, casing: 'lower' }) });

            await dataSource.getRepository(NodeEntity).update(node.id, {
                ...data,
                version,
                createdAt: DAY,
            });
        }
    });

    afterAll(async () => {
        await suite.teardown();
    });

    const request = (path: string, token?: string) => fetch(
        `${baseURL}${path}`,
        { headers: { authorization: token ? `Bearer ${token}` : authorization } },
    );

    const DAYS = 'group=bucket(createdAt,day)&aggregate=count';

    it('should count analyses', async () => {
        const { data, meta } = await suite.client.analysis.getStats({
            filters: and(gte('createdAt', SINCE), eq('projectId', projectId)),
            groups: [{ name: 'bucket', params: ['createdAt', 'day'] }, 'executionStatus'],
            aggregates: ['count'],
        });

        expect(data).toEqual([
            {
                createdAt: DAY, 
                executionStatus: null, 
                count: 2, 
            },
            {
                createdAt: NEXT_DAY, 
                executionStatus: null, 
                count: 1, 
            },
        ]);
        expect(meta).toMatchObject({
            from: SINCE, 
            bucket: 'day', 
            total: 3, 
        });
        expect(meta).not.toHaveProperty('retentionDays');
    });

    it('should count projects', async () => {
        const { data, meta } = await suite.client.project.getStats({
            filters: and(gte('createdAt', SINCE), eq('id', projectId)),
            groups: [{ name: 'bucket', params: ['createdAt', 'month'] }],
            aggregates: ['count'],
        });

        expect(data).toEqual([{ createdAt: SINCE, count: 1 }]);
        expect(meta.total).toBe(1);
    });

    it('should count nodes, a boolean group as a boolean', async () => {
        const { data, meta } = await suite.client.node.getStats({
            filters: and(gte('createdAt', SINCE), eq('version', version)),
            groups: [{ name: 'bucket', params: ['createdAt', 'day'] }, 'online', 'type'],
            aggregates: ['count'],
        });

        expect(data).toHaveLength(2);
        expect(data).toEqual(expect.arrayContaining([
            {
                createdAt: DAY,
                online: true,
                type: NodeType.DEFAULT,
                count: 2,
            },
            {
                createdAt: DAY,
                online: false,
                type: NodeType.AGGREGATOR,
                count: 1,
            },
        ]));
        expect(meta.total).toBe((await suite.client.node.getMany({ filters: { version } })).meta.total);
    });

    it('should count by the current state', async () => {
        const nodes = await suite.client.node.getStats({
            filters: eq('version', version),
            groups: ['online'],
            aggregates: ['count'],
        });

        expect(nodes.data).toHaveLength(2);
        expect(nodes.data).toEqual(expect.arrayContaining([{ online: true, count: 2 }, { online: false, count: 1 }]));
        expect(nodes.meta.total).toBe(3);

        const analyses = await suite.client.analysis.getStats({
            filters: and(eq('projectId', projectId), gte('createdAt', NEXT_DAY)),
            groups: ['executionStatus'],
            aggregates: ['count'],
        });

        expect(analyses.data).toEqual([{ executionStatus: null, count: 1 }]);
        expect(analyses.meta.total).toBe(1);
        expect(analyses.meta).not.toHaveProperty('bucket');
    });

    it('should gate the statistics like the lists', async () => {
        const query = `?${DAYS}&filter=gte(createdAt,'${SINCE}')`;
        const [none, reader] = await Promise.all([
            createRestrictedAccessToken(),
            createRestrictedAccessToken([PermissionName.NODE_READ, PermissionName.ANALYSIS_READ]),
        ]);

        expect((await request(`/nodes/@stats${query}`, none)).status).toBe(403);
        expect((await request(`/analyses/@stats${query}`, none)).status).toBe(403);
        expect((await request(`/projects/@stats${query}`, none)).status).toBe(200);
        expect((await request(`/nodes/@stats${query}`, reader)).status).toBe(200);
        expect((await request(`/analyses/@stats${query}`, reader)).status).toBe(200);

        for (const path of ['analyses', 'projects', 'nodes']) {
            expect((await fetch(`${baseURL}/${path}/@stats${query}`)).status).toBe(401);
        }
    });

    describe.each(['analyses', 'projects', 'nodes'])('/%s', (path) => {
        it.each([
            ['no query, read as an id', '', 'The query must group by at least one key.'],
            ['a missing lower bound', `?${DAYS}`, 'The filter must carry a lower bound on createdAt.'],
            ['a disallowed filter key', `?${DAYS}&filter[description]=x`, 'rejected'],
            ['a disallowed group', `?group=bucket(createdAt,day),name&aggregate=count&filter=gte(createdAt,'${SINCE}')`, 'rejected'],
            ['an unreadable date', `?${DAYS}&filter=gte(createdAt,'garbage')`, 'rejected'],
        ])('should refuse %s on @stats', async (_name, query, message) => {
            const response = await request(`/${path}/@stats${query}`);

            expect(response.status).toBe(400);
            expect((await response.json()).message).toContain(message);
        });

        it('should advertise groups and aggregates on @stats only', async () => {
            const list = await (await request(`/${path}`)).json();
            const stats = await (await request(`/${path}/@stats?${DAYS}&filter=gte(createdAt,'${SINCE}')`)).json();

            expect(Object.keys(stats.meta.schema.groups.functions)).toEqual(['bucket']);
            expect(Object.keys(stats.meta.schema.aggregates.functions)).toEqual(['count']);
            expect(stats.meta.schema).not.toHaveProperty('sorts');
            expect(list.meta.schema).not.toHaveProperty('groups');
            expect(list.meta.schema).not.toHaveProperty('aggregates');
            expect(list.meta.schema).toHaveProperty('sorts');
        });

        it('should filter the list by a range of createdAt', async () => {
            const read = async (filter: string) => (await (await request(`/${path}?filter=${filter}&page[limit]=50`)).json()).data;

            const rows = await read(`and(gte(createdAt,'${DAY}'),lt(createdAt,'${NEXT_DAY}'))`);

            expect(rows.length).toBeGreaterThan(0);
            expect(rows.every((row: { createdAt: string }) => row.createdAt === DAY)).toBe(true);
        });

        it('should refuse any other operator on createdAt', async () => {
            expect((await request(`/${path}?filter=eq(createdAt,'${DAY}')`)).status).toBe(400);
            expect((await request(`/${path}?filter[createdAt]=${DAY}`)).status).toBe(400);
        });

        // like any value its column's type cannot hold: it never widens the list
        it('should list nothing for a date it cannot read', async () => {
            for (const query of ["filter=gte(createdAt,'garbage')", 'filter[createdAt]=>garbage']) {
                const response = await request(`/${path}?${query}`);

                expect(response.status).toBe(200);
                expect((await response.json()).data).toEqual([]);
            }
        });

        it('should keep dropping an unknown bracket key on the list, and leave group and aggregate unread', async () => {
            const { meta } = await (await request(`/${path}`)).json();

            for (const query of ['filter[description]=x', 'group=bucket(createdAt,day)&aggregate=count', 'group=name&aggregate=nope']) {
                const response = await request(`/${path}?${query}`);

                expect(response.status).toBe(200);

                const body = await response.json();

                expect(body.meta.total).toBe(meta.total);
                expect(body.data[0].id).toBeDefined();
                expect(body.data[0].count).toBeUndefined();
            }
        });
    });
});
