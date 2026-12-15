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
import { EventEntity } from '../../../src/adapters/database/index.ts';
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

    // Two events of one refId whose `created_at` is set, through the data source, to a known
    // pair: `middle` lies between them and off the whole-second grid, so the range filter is
    // checked at a sub-second boundary on every database, whatever precision it stores.
    const seedRange = async () => {
        const refId = randomUUID();
        const first = await createEvent({ refType: 'project', refId });
        const second = await createEvent({ refType: 'project', refId });
        const repository = suite.dataSource().getRepository(EventEntity);

        await repository.update(first.id, { createdAt: '2026-03-01T10:00:00.250Z' });
        await repository.update(second.id, { createdAt: '2026-03-01T10:00:02.750Z' });

        return {
            refId,
            first,
            second,
            middle: '2026-03-01T10:00:01.500Z',
        };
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
        const nodeId = randomUUID();

        // carries `node` and the project's id, but on two different references
        const event = await createEvent({
            refType: 'projectNode',
            refId: randomUUID(),
            references: [
                { refType: 'project', refId: projectId },
                { refType: 'node', refId: nodeId },
            ],
        });

        const found = await (await getEvents(referenceFilter('node', nodeId))).json();

        expect(found.data.map((entry: { id: string }) => entry.id)).toEqual([event.id]);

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
            const seeded = await seedRange();
            const { refId, first } = seeded;
            const { second, middle } = seeded;

            const idsOf = async (operator: string, value: string) => {
                const expression = `and(eq(refId,'${refId}'),${operator}(createdAt,'${value}'))`;
                const response = await getEvents(`filter=${encodeURIComponent(expression)}`);

                expect(response.status).toBe(200);

                return (await response.json()).data.map((entry: { id: string }) => entry.id);
            };

            expect(await idsOf('gt', middle)).toEqual([second.id]);
            expect(await idsOf('gte', middle)).toEqual([second.id]);
            expect(await idsOf('lt', middle)).toEqual([first.id]);
            expect(await idsOf('lte', middle)).toEqual([first.id]);
            // a bound just either side of the first event, off the second grid
            expect(await idsOf('gt', '2026-03-01T10:00:00.100Z')).toHaveLength(2);
            expect(await idsOf('lt', '2026-03-01T10:00:00.100Z')).toEqual([]);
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

        it('should answer the complement for a negated range in the expression dialect', async () => {
            const seeded = await seedRange();
            const { refId, first } = seeded;
            const { second, middle } = seeded;
            const expression = `and(eq(refId,'${refId}'),not(gt(createdAt,'${middle}')))`;
            const response = await getEvents(`filter=${encodeURIComponent(expression)}`);

            expect(response.status).toBe(200);

            const ids = (await response.json()).data.map((entry: { id: string }) => entry.id);

            expect(ids).toEqual([first.id]);
            expect(ids).not.toContain(second.id);
        });

        it.each([
            ['an unparseable date', "gt(createdAt,'garbage')"],
            ['an unparseable date next to a valid one', "and(gt(createdAt,'garbage'),lt(createdAt,'2026-01-01T00:00:00.000Z'))"],
        ])('should answer 400 for %s in the expression dialect', async (_name, expression) => {
            const response = await getEvents(`filter=${encodeURIComponent(expression)}`);

            expect(response.status).toBe(400);
        });

        it.each([
            ['an unparseable date', '>garbage'],
            ['two range operators in one value', '>2026-01-01T00:00:00.000Z,<2026-02-01T00:00:00.000Z'],
        ])('should answer 400 for %s in the bracket dialect', async (_name, value) => {
            const response = await getEvents(`filter[createdAt]=${encodeURIComponent(value)}`);

            expect(response.status).toBe(400);
        });

        // Upstream: tada5hi/rapiq#1132 (nothing reports the dropped negation).
        // rapiq's bracket dialect drops the `!` of `!>` before the gate sees the leaf, so the
        // request is read as a plain `>`. Pinned so that an upstream fix is noticed.
        it('should read a negated bracket range as the plain range', async () => {
            const {
                refId,
                second,
                middle,
            } = await seedRange();
            const response = await getEvents(`filter[refId]=${refId}&filter[createdAt]=${encodeURIComponent(`!>${middle}`)}`);

            expect(response.status).toBe(200);
            expect((await response.json()).data.map((entry: { id: string }) => entry.id)).toEqual([second.id]);
        });
    });
});
