/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { randomUUID } from 'node:crypto';
import { PermissionName } from '@privateaim/kit';
import { createAdminAuthorizationHeader, createRestrictedAccessToken } from '@privateaim/server-test-kit';
import {
    afterAll,
    beforeAll,
    describe,
    expect,
    it,
} from 'vitest';
import { createTestSuite } from '../../utils';

describe('event references', () => {
    const suite = createTestSuite();
    let baseURL: string;
    let authorization: string;

    beforeAll(async () => {
        await suite.setup();
        baseURL = suite.client().getBaseURL().replace(/\/+$/, '');
        authorization = await createAdminAuthorizationHeader();
    });

    afterAll(async () => {
        await suite.teardown();
    });

    const getEvents = (queryString: string, token?: string) => fetch(`${baseURL}/events?${queryString}`, { headers: { authorization: token ? `Bearer ${token}` : authorization } });

    const createEvent = async (body: Record<string, unknown>) => {
        const response = await fetch(`${baseURL}/events`, {
            method: 'POST',
            headers: { 'content-type': 'application/json', authorization },
            body: JSON.stringify({
                scope: 'entity',
                name: 'updated',
                expiring: false,
                ...body,
            }),
        });

        expect(response.status).toBe(201);

        return (await response.json()).data as { id: string, createdAt: string };
    };

    const referenceFilter = (refType: string, refId: string) => `filter=${encodeURIComponent(`and(eq(references.refType,'${refType}'),eq(references.refId,'${refId}'))`)}`;

    it('should find an event by a referenced entity', async () => {
        const nodeId = randomUUID();
        const event = await createEvent({
            refType: 'projectNode',
            refId: randomUUID(),
            references: [{ refType: 'node', refId: nodeId }],
        });

        await createEvent({ refType: 'node', refId: randomUUID() });

        const response = await getEvents(referenceFilter('node', nodeId));

        expect(response.status).toBe(200);

        const body = await response.json();

        expect(body.data.map((entry: { id: string }) => entry.id)).toEqual([event.id]);
        expect(body.data[0].references).toBeUndefined();
    });

    it('should match type and id on one reference', async () => {
        const projectId = randomUUID();

        await createEvent({ refType: 'project', refId: projectId });

        const response = await getEvents(referenceFilter('node', projectId));

        expect(response.status).toBe(200);

        const body = await response.json();

        expect(body.data).toEqual([]);
        expect(body.meta.total).toBe(0);
    });

    it('should list an event with several references once', async () => {
        const projectId = randomUUID();
        const event = await createEvent({
            refType: 'projectNode',
            refId: randomUUID(),
            references: [
                { refType: 'project', refId: projectId },
                { refType: 'node', refId: projectId },
            ],
        });

        const response = await getEvents(`filter=${encodeURIComponent(`eq(references.refId,'${projectId}')`)}`);

        expect(response.status).toBe(200);

        const body = await response.json();

        expect(body.data.map((entry: { id: string }) => entry.id)).toEqual([event.id]);
        expect(body.meta.total).toBe(1);
    });

    it('should hide a referenced event of another realm', async () => {
        const projectId = randomUUID();

        await createEvent({
            refType: 'project',
            refId: projectId,
            realmId: randomUUID(),
        });

        const own = await createEvent({ refType: 'project', refId: projectId });

        const token = await createRestrictedAccessToken([PermissionName.EVENT_READ]);
        const response = await getEvents(referenceFilter('project', projectId), token);

        expect(response.status).toBe(200);

        const body = await response.json();

        expect(body.data.map((entry: { id: string }) => entry.id)).toEqual([own.id]);
        expect(body.meta.total).toBe(1);

        const foreignOnly = randomUUID();

        await createEvent({
            refType: 'project', 
            refId: foreignOnly, 
            realmId: randomUUID(), 
        });

        const hidden = await (await getEvents(referenceFilter('project', foreignOnly), token)).json();

        expect(hidden.data).toEqual([]);
        expect(hidden.meta.total).toBe(0);
    });

    it('should include references on request', async () => {
        const nodeId = randomUUID();
        const refId = randomUUID();

        await createEvent({
            refType: 'projectNode',
            refId,
            references: [{ refType: 'node', refId: nodeId }],
        });

        const response = await getEvents(`include=references&filter[refId]=${refId}`);

        expect(response.status).toBe(200);

        const { data } = await response.json();

        expect(data).toHaveLength(1);
        expect(data[0].references.map((ref: { refType: string }) => ref.refType).sort())
            .toEqual(['node', 'projectNode']);
        // the projection of the scalar columns is unchanged by the relation
        expect(data[0].scope).toBe('entity');
        expect(data[0].createdAt).toBeDefined();
    });

    it('should keep every scalar column on a list without include', async () => {
        const refId = randomUUID();
        const event = await createEvent({ refType: 'project', refId });

        const { data } = await (await getEvents(`filter[refId]=${refId}`)).json();
        const { references, ...scalars } = event as Record<string, unknown>;

        expect(references).toBeDefined();
        expect(data[0]).toEqual(scalars);
    });

    describe('createdAt range', () => {
        it('should filter by a createdAt range', async () => {
            const refId = randomUUID();
            const first = await createEvent({ refType: 'project', refId });

            await new Promise((resolve) => {
                setTimeout(resolve, 1100); 
            });

            const second = await createEvent({ refType: 'project', refId });

            const idsOf = async (operator: string, value: string) => {
                const expression = `and(eq(refId,'${refId}'),${operator}(createdAt,'${value}'))`;
                const response = await getEvents(`filter=${encodeURIComponent(expression)}`);

                expect(response.status).toBe(200);

                return (await response.json()).data.map((entry: { id: string }) => entry.id);
            };

            const middle = new Date(new Date(first.createdAt).getTime() + 550).toISOString();

            expect(await idsOf('gt', middle)).toEqual([second.id]);
            expect(await idsOf('gte', middle)).toEqual([second.id]);
            expect(await idsOf('lt', middle)).toEqual([first.id]);
            expect(await idsOf('lte', middle)).toEqual([first.id]);
        });

        it.each([
            ['eq', "eq(createdAt,'2026-01-01T00:00:00.000Z')"],
            ['ne', "ne(createdAt,'2026-01-01T00:00:00.000Z')"],
            ['in', "in(createdAt,'2026-01-01T00:00:00.000Z')"],
            ['nin', "nin(createdAt,'2026-01-01T00:00:00.000Z')"],
            ['not', "not(eq(createdAt,'2026-01-01T00:00:00.000Z'))"],
            ['nested', "and(gt(createdAt,'2026-01-01T00:00:00.000Z'),eq(createdAt,'2026-01-01T00:00:00.000Z'))"],
        ])('should answer 400 for createdAt %s', async (_name, expression) => {
            const response = await getEvents(`filter=${encodeURIComponent(expression)}`);

            expect(response.status).toBe(400);
        });

        it('should answer 400 for createdAt equality in the bracket dialect', async () => {
            for (const query of [
                'filter[createdAt]=2026-01-01T00:00:00.000Z',
                'filter[createdAt]=!2026-01-01T00:00:00.000Z',
                'filter[createdAt]=2026-01-01T00:00:00.000Z,2026-01-02T00:00:00.000Z',
            ]) {
                const response = await getEvents(query);

                expect(response.status).toBe(400);
            }
        });

        it('should accept the range operators in the bracket dialect', async () => {
            const response = await getEvents(`filter[createdAt]=${encodeURIComponent('>2020-01-01T00:00:00.000Z')}`);

            expect(response.status).toBe(200);
        });
    });
});
