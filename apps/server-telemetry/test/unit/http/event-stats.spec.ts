/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { randomUUID } from 'node:crypto';
import { PermissionName } from '@privateaim/kit';
import { createAdminAuthorizationHeader, createRestrictedAccessToken } from '@privateaim/server-test-kit';
import type { EventStatsQuery, EventStatsResponse } from '@privateaim/telemetry-kit';
import { buildQueryString } from '@privateaim/telemetry-kit';
import type { ICondition } from '@rapiq/core';
import {
    and,
    eq,
    gte,
    lt,
} from '@rapiq/core';
import {
    afterAll,
    beforeAll,
    describe,
    expect,
    it,
} from 'vitest';
import { EventEntity } from '../../../src/adapters/database/index.ts';
import { createTestSuite } from '../../utils';

const HOUR_IN_MS = 3_600_000;
const DAY_IN_MS = 86_400_000;

describe('event statistics', () => {
    const suite = createTestSuite();
    let baseURL: string;
    let authorization: string;

    // whole days behind today, inside the default retention of 7 days
    const today = new Date();

    today.setUTCHours(0, 0, 0, 0);

    const at = (daysAgo: number, offset = 0) => new Date(today.getTime() - (daysAgo * DAY_IN_MS) + offset).toISOString();

    beforeAll(async () => {
        await suite.setup();
        baseURL = suite.client().getBaseURL().replace(/\/+$/, '');
        authorization = await createAdminAuthorizationHeader();
    });

    afterAll(async () => {
        await suite.teardown();
    });

    const fetchStats = (queryString: string, token?: string) => fetch(
        `${baseURL}/events/@stats${queryString}`,
        { headers: { authorization: token ? `Bearer ${token}` : authorization } },
    );

    const readStats = async (query: EventStatsQuery, token?: string): Promise<EventStatsResponse> => {
        const response = await fetchStats(buildQueryString(query), token);

        expect(response.status).toBe(200);

        return response.json();
    };

    const createEvent = async (data: {
        createdAt: string,
        refId: string,
        refType?: string,
        name?: string,
        realmId?: string,
        references?: { refType: string, refId: string }[],
    }) => {
        const { createdAt, ...body } = data;
        const response = await fetch(`${baseURL}/events`, {
            method: 'POST',
            headers: { 'content-type': 'application/json', authorization },
            body: JSON.stringify({
                scope: 'entity',
                name: 'updated',
                refType: 'project',
                expiring: false,
                ...body,
            }),
        });

        expect(response.status).toBe(201);

        const { data: { id } } = await response.json();

        await suite.dataSource().getRepository(EventEntity).update(id, { createdAt });
    };

    /** The three days before today, narrowed to the conditions. */
    const buildQuery = (unit: 'hour' | 'day' | 'month', ...conditions: ICondition[]): EventStatsQuery => ({
        filters: and(gte('createdAt', at(3)), lt('createdAt', at(0)), ...conditions),
        groups: [{ name: 'bucket', params: ['createdAt', unit] }],
        aggregates: ['count'],
    });

    it('should count day buckets per group', async () => {
        const refId = randomUUID();

        // both sides of a UTC day edge
        await createEvent({ refId, createdAt: at(2, -1000) });
        await createEvent({ refId, createdAt: at(2) });
        await createEvent({ refId, createdAt: at(2, DAY_IN_MS - 1000) });
        await createEvent({
            refId,
            name: 'created',
            createdAt: at(2),
        });

        const response = await suite.client().event.getStats({
            ...buildQuery('day', eq('refId', refId)),
            groups: [{ name: 'bucket', params: ['createdAt', 'day'] }, 'scope', 'name', 'refType'],
        });

        const group = { scope: 'entity', refType: 'project' };

        expect(response.data).toEqual([
            {
                ...group,
                name: 'updated',
                createdAt: at(3),
                count: 1,
            },
            {
                ...group,
                name: 'created',
                createdAt: at(2),
                count: 1,
            },
            {
                ...group,
                name: 'updated',
                createdAt: at(2),
                count: 2,
            },
        ]);
        expect(response.meta).toMatchObject({
            from: at(3),
            to: at(0),
            bucket: 'day',
            total: 4,
            retentionDays: 7,
        });
    });

    it('should count hour buckets', async () => {
        const refId = randomUUID();

        await createEvent({ refId, createdAt: at(1, 5 * HOUR_IN_MS) });
        await createEvent({ refId, createdAt: at(1, (6 * HOUR_IN_MS) - 1000) });
        await createEvent({ refId, createdAt: at(1, 23 * HOUR_IN_MS) });

        const response = await readStats(buildQuery('hour', eq('refId', refId)));

        expect(response.data).toEqual([
            { createdAt: at(1, 5 * HOUR_IN_MS), count: 2 },
            { createdAt: at(1, 23 * HOUR_IN_MS), count: 1 },
        ]);
        expect(response.meta.bucket).toEqual('hour');
    });

    it('should leave the window out of the total', async () => {
        const refId = randomUUID();

        await createEvent({ refId, createdAt: at(1) });
        await createEvent({ refId, createdAt: at(40) });

        const { data, meta } = await readStats(buildQuery('day', eq('refId', refId)));

        expect(data).toEqual([{ createdAt: at(1), count: 1 }]);
        expect(meta.total).toBe(2);
    });

    it('should count up to now without an upper bound', async () => {
        const refId = randomUUID();

        await createEvent({ refId, createdAt: at(1) });
        await createEvent({ refId, createdAt: at(-2) });

        const { data, meta } = await readStats({
            ...buildQuery('day'),
            filters: and(gte('createdAt', at(3)), eq('refId', refId)),
        });

        expect(data).toEqual([{ createdAt: at(1), count: 1 }]);
        expect(new Date(meta.to).getTime()).toBeGreaterThan(today.getTime());
    });

    it('should filter by realm', async () => {
        const refId = randomUUID();
        const realmId = randomUUID();

        await createEvent({ refId, createdAt: at(1) });
        await createEvent({
            refId,
            realmId,
            createdAt: at(1),
        });

        const { data, meta } = await readStats(buildQuery('day', eq('refId', refId), eq('realmId', realmId)));

        expect(data).toEqual([{ createdAt: at(1), count: 1 }]);
        expect(meta.total).toBe(1);
    });

    it('should count an event with several references once', async () => {
        const refId = randomUUID();

        await createEvent({
            refType: 'projectNode',
            refId: randomUUID(),
            createdAt: at(1),
            references: [{ refType: 'project', refId }, { refType: 'node', refId }],
        });

        const byId = await readStats(buildQuery('day', eq('references.refId', refId)));

        expect(byId.data).toEqual([{ createdAt: at(1), count: 1 }]);
        expect(byId.meta.total).toBe(1);

        // type and id match on one reference
        const byPair = await readStats(buildQuery('day', eq('references.refType', 'projectNode'), eq('references.refId', refId)));

        expect(byPair.data).toEqual([]);
        expect(byPair.meta.total).toBe(0);
    });

    it('should tell a reader nothing about another realm', async () => {
        const refId = randomUUID();

        await createEvent({
            refId,
            realmId: randomUUID(),
            createdAt: at(1),
        });

        const token = await createRestrictedAccessToken([PermissionName.EVENT_READ]);

        for (const condition of [eq('refId', refId), eq('references.refId', refId)]) {
            const query = buildQuery('day', condition);

            // the wider reader asks first, so its answer is the cached one
            const admin = await readStats(query);

            expect(admin.data).toEqual([{ createdAt: at(1), count: 1 }]);
            expect(admin.meta.total).toBe(1);

            const reader = await readStats(query, token);

            expect(reader.data).toEqual([]);
            expect(reader.meta.total).toBe(0);
        }
    });

    it('should count the reader\'s own realm', async () => {
        const refId = randomUUID();

        // stamped with the admin's realm, which is the reader's
        await createEvent({ refId, createdAt: at(1) });

        const token = await createRestrictedAccessToken([PermissionName.EVENT_READ]);
        const { data, meta } = await readStats(buildQuery('day', eq('refId', refId)), token);

        expect(data).toEqual([{ createdAt: at(1), count: 1 }]);
        expect(meta.total).toBe(1);
    });

    it('should answer 403 without a read permission', async () => {
        const response = await fetchStats(buildQueryString(buildQuery('day')), await createRestrictedAccessToken());

        expect(response.status).toBe(403);
    });

    it('should answer 401 without a login', async () => {
        const response = await fetch(`${baseURL}/events/@stats${buildQueryString(buildQuery('day'))}`);

        expect(response.status).toBe(401);
    });

    it('should not read @stats as an event id', async () => {
        const response = await fetchStats('');

        expect(response.status).toBe(400);
        expect((await response.json()).message).toEqual('The query must group by at least one key.');
    });

    it('should count without a bucket', async () => {
        const refId = randomUUID();

        await createEvent({ refId, createdAt: at(1) });
        await createEvent({ refId, createdAt: at(40) });
        await createEvent({
            refId,
            name: 'created',
            createdAt: at(40),
        });

        const { data, meta } = await readStats({
            filters: eq('refId', refId),
            groups: ['name'],
            aggregates: ['count'],
        });

        expect(data).toEqual([{ name: 'created', count: 1 }, { name: 'updated', count: 2 }]);
        expect(meta).toMatchObject({ total: 3, retentionDays: 7 });

        for (const key of ['from', 'to', 'bucket']) {
            expect(meta).not.toHaveProperty(key);
        }
    });

    const DAYS = 'group=bucket(createdAt,day)&aggregate=count';

    it.each([
        ['a disallowed filter key', () => `${DAYS}&filter=and(gte(createdAt,'${at(1)}'),eq(actorName,'x'))`, 'rejected'],
        ['a disallowed filter key in the bracket dialect', () => `${DAYS}&filter[actorName]=x`, 'rejected'],
        ['a disallowed group', () => `group=bucket(createdAt,day),actorName&aggregate=count&filter=gte(createdAt,'${at(1)}')`, 'rejected'],
        ['an unknown bucket unit', () => `group=bucket(createdAt,week)&aggregate=count&filter=gte(createdAt,'${at(1)}')`, 'rejected'],
        ['a disallowed aggregate', () => `group=bucket(createdAt,day)&aggregate=sum(refId)&filter=gte(createdAt,'${at(1)}')`, 'rejected'],
        ['a missing lower bound', () => DAYS, 'The filter must carry a lower bound on createdAt.'],
        ['a missing aggregate', () => `group=bucket(createdAt,day)&filter=gte(createdAt,'${at(1)}')`, 'The query must aggregate count.'],
        ['too many buckets', () => `${DAYS}&filter=gte(createdAt,'${at(800)}')`, 'The window spans more than 744 buckets.'],
        ['a window past the retention', () => `${DAYS}&filter=gte(createdAt,'${at(9)}')`, 'The window reaches back past the event retention of 7 days.'],
    ])('should answer 400 for %s', async (_name, queryString, message) => {
        const response = await fetchStats(`?${queryString()}`);

        expect(response.status).toBe(400);
        expect((await response.json()).message).toContain(message);
    });

    it('should answer the documented wire form', async () => {
        const refId = randomUUID();

        await createEvent({
            refType: 'projectNode',
            refId: randomUUID(),
            createdAt: at(1),
            references: [{ refType: 'node', refId }],
        });

        const { data } = await (await fetchStats(
            `?filter=and(gte(createdAt,'${at(3)}'),eq(references.refType,'node'),eq(references.refId,'${refId}'))` +
            '&group=bucket(createdAt,day),scope,name&aggregate=count',
        )).json();

        expect(data).toEqual([{
            createdAt: at(1),
            scope: 'entity',
            name: 'updated',
            count: 1,
        }]);
    });

    describe('meta.schema', () => {
        it('should advertise only what the statistic accepts', async () => {
            const { meta } = await readStats(buildQuery('day'));

            expect(meta.schema.filters?.allowed).toContain('createdAt');
            expect(meta.schema.groups?.allowed).toEqual(['scope', 'name', 'refType']);
            expect(Object.keys(meta.schema.groups?.functions ?? {})).toEqual(['bucket']);
            expect(Object.keys(meta.schema.aggregates?.functions ?? {})).toEqual(['count']);

            for (const parameter of ['fields', 'pagination', 'relations', 'sorts']) {
                expect(meta.schema).not.toHaveProperty(parameter);
            }
        });

        it('should not advertise groups and aggregates on the list', async () => {
            const { meta } = await suite.client().event.getMany();

            expect(meta.schema).not.toHaveProperty('groups');
            expect(meta.schema).not.toHaveProperty('aggregates');

            for (const parameter of ['fields', 'filters', 'pagination', 'relations', 'sorts']) {
                expect(meta.schema).toHaveProperty(parameter);
            }
        });
    });

    it('should leave group and aggregate unread on the list', async () => {
        const refId = randomUUID();

        await createEvent({ refId, createdAt: at(1) });

        // `actorName` is no allowed group: read, it would answer 400
        for (const queryString of ['group=bucket(createdAt,day)&aggregate=count', 'group=actorName&aggregate=nope']) {
            const response = await fetch(`${baseURL}/events?filter[refId]=${refId}&${queryString}`, { headers: { authorization } });

            expect(response.status).toBe(200);

            const { data } = await response.json();

            expect(data).toHaveLength(1);
            expect(data[0].refId).toEqual(refId);
            expect(data[0].count).toBeUndefined();
        }
    });
});
