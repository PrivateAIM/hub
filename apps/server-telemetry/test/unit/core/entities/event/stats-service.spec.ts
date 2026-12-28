/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { randomUUID } from 'node:crypto';
import { isPermissionError } from '@authup/access';
import { ErrorCode } from '@privateaim/errors';
import { PermissionName } from '@privateaim/kit';
import type { FakeActorContext } from '@privateaim/server-test-kit';
import {
    createAllowAllActor,
    createDenyAllActor,
    createScopedActor,
} from '@privateaim/server-test-kit';
import type { Event } from '@privateaim/telemetry-kit';
import {
    eq,
    inArray,
    isFilter,
    isFilters,
    regex,
} from '@rapiq/core';
import type { ICondition } from '@rapiq/core';
import {
    beforeEach,
    describe,
    expect,
    it,
} from 'vitest';
import { createEventStatsService } from '../../../../../src/core/entities/event/stats.ts';
import type { IEventStatsService } from '../../../../../src/core/entities/index.ts';
import { FakeEventRepository } from './fake-repository.ts';

const NOW = '2026-09-23T10:30:00.000Z';
const TODAY = '2026-09-23T00:00:00.000Z';
const WEEK_AGO = '2026-09-16T00:00:00.000Z';
const LOWER_BOUND = `gte(createdAt,'${WEEK_AGO}')`;

const QUERY = {
    filter: LOWER_BOUND,
    group: 'bucket(createdAt,day),scope,name',
    aggregate: 'count',
};

describe('EventStatsService', () => {
    let time: Date;
    let repository: FakeEventRepository;
    let service: IEventStatsService;

    beforeEach(() => {
        time = new Date(NOW);
        repository = new FakeEventRepository();
        service = createEventStatsService({
            repository,
            retentionDays: 7,
            now: () => new Date(time),
        });
    });

    const seed = (data: Partial<Event> = {}) => repository.seed(repository.create({
        scope: 'entity',
        name: 'updated',
        refType: 'project',
        realmId: 'realm-a',
        createdAt: '2026-09-23T10:00:00.000Z',
        ...data,
    }));

    const advance = (ms: number) => {
        time = new Date(time.getTime() + ms);
    };

    const createAdmin = (): FakeActorContext => createScopedActor({ realmScope: 'any' });

    const countCreatedAtBounds = (conditions: ICondition): string[] => {
        if (isFilters(conditions)) {
            return conditions.value.flatMap((child) => countCreatedAtBounds(child));
        }

        return isFilter(conditions) && conditions.field === 'createdAt' ? [conditions.operator] : [];
    };

    it('should count per day bucket and group', async () => {
        seed();
        seed();
        seed({ name: 'created' });
        seed({ createdAt: '2026-09-22T23:59:59.999Z' });

        const { data, meta } = await service.getMany(QUERY, createAdmin());

        expect(data).toHaveLength(3);
        expect(data).toEqual(expect.arrayContaining([
            {
                createdAt: TODAY,
                scope: 'entity',
                name: 'updated',
                count: 2,
            },
            {
                createdAt: TODAY,
                scope: 'entity',
                name: 'created',
                count: 1,
            },
            {
                createdAt: '2026-09-22T00:00:00.000Z',
                scope: 'entity',
                name: 'updated',
                count: 1,
            },
        ]));
        expect(meta).toEqual({
            from: WEEK_AGO,
            to: NOW,
            bucket: 'day',
            total: 4,
            retentionDays: 7,
        });
    });

    it('should answer every group, never a page of them', async () => {
        for (let i = 0; i < 60; i++) {
            seed({ name: `event-${i}` });
        }

        const { data } = await service.getMany({
            ...QUERY,
            page: { limit: 10 },
            sort: '-createdAt',
        }, createAdmin());

        expect(data).toHaveLength(60);
        expect(repository.aggregateCalls[0].sorts.value).toEqual([]);
    });

    it('should end an open window at the read instant', async () => {
        seed({ createdAt: '2026-09-23T11:00:00.000Z' });

        const { data } = await service.getMany(QUERY, createAdmin());

        expect(data).toEqual([]);
        expect(countCreatedAtBounds(repository.aggregateCalls[0].filters)).toEqual(['gte', 'lt']);
    });

    it('should keep an explicit upper bound', async () => {
        seed({ createdAt: '2026-09-17T12:00:00.000Z' });
        seed({ createdAt: '2026-09-19T12:00:00.000Z' });

        const { data, meta } = await service.getMany({
            ...QUERY,
            filter: `and(${LOWER_BOUND},lt(createdAt,'2026-09-18T00:00:00.000Z'))`,
        }, createAdmin());

        expect(data.map((row) => row.createdAt)).toEqual(['2026-09-17T00:00:00.000Z']);
        expect(meta.to).toEqual('2026-09-18T00:00:00.000Z');
        expect(countCreatedAtBounds(repository.aggregateCalls[0].filters)).toEqual(['gte', 'lt']);
    });

    it.each([
        ['a bucket in second place', { ...QUERY, group: 'scope,bucket(createdAt,day)' }, 'The first group must be bucket(createdAt, hour|day|month).'],
        ['a missing lower bound', { ...QUERY, filter: undefined }, 'The filter must carry a lower bound on createdAt.'],
        ['a missing aggregate', { ...QUERY, aggregate: undefined }, 'The query must aggregate count.'],
        [
            'a window past the retention',
            { ...QUERY, filter: "gte(createdAt,'2026-09-15T00:00:00.000Z')" },
            'The window reaches back past the event retention of 7 days.',
        ],
    ])('should refuse %s by name', async (_name, query, message) => {
        await expect(service.getMany(query, createAdmin())).rejects.toMatchObject({ code: ErrorCode.BAD_REQUEST, message });

        expect(repository.aggregateCalls).toEqual([]);
        expect(repository.countCalls).toEqual([]);
    });

    it('should refuse a caller without a read permission', async () => {
        await expect(service.getMany(QUERY, createDenyAllActor())).rejects.toSatisfy(isPermissionError);

        expect(repository.aggregateCalls).toEqual([]);
        expect(repository.countCalls).toEqual([]);
    });

    it('should ask for the permissions the list asks for', async () => {
        const actor = createAdmin();

        await service.getMany(QUERY, actor);

        expect(actor.permissionEvaluator.preEvaluateOneOfCalls).toEqual([
            expect.objectContaining({ name: [PermissionName.EVENT_READ, PermissionName.EVENT_DELETE] }),
        ]);
    });

    it('should narrow to the caller\'s realm', async () => {
        seed();
        seed({ realmId: 'realm-b' });
        seed({ realmId: null });

        const { data, meta } = await service.getMany(QUERY, createScopedActor({ realmScope: 'own', realmId: 'realm-a' }));

        expect(data.map((row) => row.count)).toEqual([1]);
        expect(meta.total).toBe(1);
    });

    it('should not widen the reach through a filter on another realm', async () => {
        seed({ realmId: 'realm-b' });

        const { data, meta } = await service.getMany(
            { ...QUERY, filter: `and(${LOWER_BOUND},eq(realmId,'realm-b'))` },
            createScopedActor({ realmScope: 'own', realmId: 'realm-a' }),
        );

        expect(data).toEqual([]);
        expect(meta.total).toBe(0);
    });

    it('should count nothing on a post verdict', async () => {
        seed();

        const { data, meta } = await service.getMany(QUERY, createScopedActor({
            realmScope: 'any',
            realmId: 'realm-a',
            policy: () => true,
        }));

        expect(data).toEqual([]);
        expect(meta.total).toBe(0);
    });

    it('should leave the window out of the total', async () => {
        seed();
        seed({ createdAt: '2026-01-01T00:00:00.000Z' });
        seed({ name: 'created' });

        const { data, meta } = await service.getMany(
            { ...QUERY, filter: `and(${LOWER_BOUND},eq(name,'updated'))` },
            createAdmin(),
        );

        expect(data.map((row) => row.count)).toEqual([1]);
        expect(meta.total).toBe(2);
    });

    it('should keep a date range inside an or in the total', async () => {
        seed();
        seed({ createdAt: '2026-01-01T00:00:00.000Z' });

        const { meta } = await service.getMany({
            ...QUERY,
            filter: `and(${LOWER_BOUND},or(gte(createdAt,'2026-09-01T00:00:00.000Z'),eq(refType,'node')))`,
        }, createAdmin());

        expect(meta.total).toBe(1);
    });

    describe('cache', () => {
        it('should answer a repeated query from the cache', async () => {
            seed();

            const actor = createAdmin();
            const first = await service.getMany(QUERY, actor);

            seed();
            advance(30_000);

            // another spelling of the same filter shares the answer
            const second = await service.getMany({ ...QUERY, filter: `and(${LOWER_BOUND})` }, actor);

            expect(second).toEqual(first);
            expect(repository.aggregateCalls).toHaveLength(1);
            expect(repository.countCalls).toHaveLength(1);
        });

        it('should expire the cache after a minute', async () => {
            seed();

            const actor = createAdmin();

            await service.getMany(QUERY, actor);
            seed();
            advance(60_001);

            const { data, meta } = await service.getMany(QUERY, actor);

            expect(data.map((row) => row.count)).toEqual([2]);
            expect(meta.total).toBe(2);
        });

        it('should reuse the total for another window', async () => {
            const actor = createAdmin();

            await service.getMany(QUERY, actor);
            await service.getMany({ ...QUERY, filter: "gte(createdAt,'2026-09-20T00:00:00.000Z')" }, actor);
            await service.getMany({
                ...QUERY,
                filter: "gte(createdAt,'2026-09-20T00:00:00.000Z')",
                group: 'bucket(createdAt,hour)',
            }, actor);

            expect(repository.aggregateCalls).toHaveLength(3);
            expect(repository.countCalls).toHaveLength(1);
        });

        it('should not share an answer between actors', async () => {
            const id = randomUUID();

            await service.getMany(QUERY, createScopedActor({ realmScope: 'any', identity: { type: 'user', id } }));
            seed();

            for (const identity of [
                { type: 'user' as const, id: randomUUID() },
                { type: 'client' as const, id },
            ]) {
                const { data, meta } = await service.getMany(QUERY, createScopedActor({ realmScope: 'any', identity }));

                expect(data.map((row) => row.count)).toEqual([1]);
                expect(meta.total).toBe(1);
            }
        });

        it('should not share an answer when one actor\'s reach changes', async () => {
            seed();
            seed({ realmId: 'realm-b' });

            const actor = createAllowAllActor();

            actor.permissionEvaluator.setCompileResult({ verdict: 'allow' });
            expect((await service.getMany(QUERY, actor)).meta.total).toBe(2);

            actor.permissionEvaluator.setCompileResult({ verdict: 'conditional', condition: eq('realmId', 'realm-a') });

            const own = await service.getMany(QUERY, actor);

            expect(own.data.map((row) => row.count)).toEqual([1]);
            expect(own.meta.total).toBe(1);

            actor.permissionEvaluator.setCompileResult({ verdict: 'deny' });

            const none = await service.getMany(QUERY, actor);

            expect(none.data).toEqual([]);
            expect(none.meta.total).toBe(0);
        });

        // JSON writes every RegExp as `{}`
        it('should tell two reaches apart that differ in a pattern only', async () => {
            seed({ name: 'created' });

            const actor = createAllowAllActor();

            actor.permissionEvaluator.setCompileResult({ verdict: 'conditional', condition: regex('name', /^created/) });
            expect((await service.getMany(QUERY, actor)).meta.total).toBe(1);

            actor.permissionEvaluator.setCompileResult({ verdict: 'conditional', condition: regex('name', /^deleted/) });
            expect((await service.getMany(QUERY, actor)).meta.total).toBe(0);
        });

        it('should refuse a caller who lost the permission, whatever the cache holds', async () => {
            const identity = { type: 'user' as const, id: randomUUID() };

            await service.getMany(QUERY, createScopedActor({ realmScope: 'any', identity }));

            await expect(service.getMany(QUERY, { ...createDenyAllActor(), identity }))
                .rejects.toSatisfy(isPermissionError);
        });

        it('should hand out answers a caller cannot change', async () => {
            seed();

            const actor = createAdmin();

            for (let i = 0; i < 2; i++) {
                const result = await service.getMany(QUERY, actor);

                expect(() => {
                    result.data[0].count = 99;
                }).toThrow(TypeError);
                expect(() => result.data.pop()).toThrow(TypeError);
                expect(() => {
                    result.meta.total = 99;
                }).toThrow(TypeError);
            }
        });
    });

    it('should pass the groups and the reach on to the repository', async () => {
        await service.getMany(
            { ...QUERY, filter: `and(${LOWER_BOUND},in(realmId,'realm-a','realm-b'))` },
            createScopedActor({ realmScope: 'own', realmId: 'realm-a' }),
        );

        const [query] = repository.aggregateCalls;

        expect(query.groups?.value.map((group) => group.key)).toEqual(['createdAt', 'scope', 'name']);
        expect(query.filters.value).toEqual(expect.arrayContaining([
            inArray('realmId', ['realm-a', 'realm-b']),
            eq('realmId', 'realm-a'),
        ]));
    });
});
