/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { appendQueryConditions } from '@authup/access';
import { ErrorCode } from '@privateaim/errors';
import {
    defineQuery,
    defineSchema,
    eq,
    gte,
} from '@rapiq/core';
import type { IQuery, QueryBuildInput } from '@rapiq/core';
import {
    beforeEach,
    describe,
    expect,
    it,
} from 'vitest';
import { LruStatsCache, StatsService } from '../../../../src';
import type { ActorContext, IStatsRepository, StatsDefinition } from '../../../../src';

type Run = {
    id: string,
    state: string | null,
    locked: boolean,
    size: number,
    createdAt: string,
};

const buildSchema = (name: string) => defineSchema<Run>({
    name,
    types: {
        state: 'string', 
        locked: 'boolean', 
        size: 'integer', 
    },
    groups: {
        allowed: ['state', 'locked', 'size'],
        functions: { bucket: { allowed: ['createdAt'] } },
    },
    aggregates: { functions: { count: {} } },
});

const NOW = '2026-09-23T10:30:00.000Z';
const TODAY = '2026-09-23T00:00:00.000Z';

const DAYS = { name: 'bucket', params: ['createdAt', 'day'] };

const query = (input: Record<string, any> = {}): Record<string, any> => ({
    filters: gte('createdAt', '2026-09-01T00:00:00.000Z'),
    groups: [DAYS, 'state'],
    aggregates: ['count'],
    ...input,
});

/** Answers what it is given and records the calls. */
class FakeStatsRepository implements IStatsRepository {
    rows: Record<string, unknown>[] = [];

    total = 0;

    readonly aggregateCalls: IQuery[] = [];

    readonly countCalls: IQuery[] = [];

    async aggregate(input: IQuery): Promise<Record<string, unknown>[]> {
        this.aggregateCalls.push(input);

        return this.rows;
    }

    async count(input: IQuery): Promise<number> {
        this.countCalls.push(input);

        return this.total;
    }
}

const actor = { identity: { type: 'user', id: 'user-1' } } as ActorContext;

describe('StatsService', () => {
    let repository: FakeStatsRepository;

    beforeEach(() => {
        repository = new FakeStatsRepository();
    });

    const create = (definition: Partial<StatsDefinition> = {}) => new StatsService({
        schema: buildSchema('run'),
        decode: (input) => defineQuery<Run>(input as QueryBuildInput<Run>),
        scope: async (input) => input,
        repository,
        now: () => new Date(NOW),
        ...definition,
    });

    it('should keep the kind of a group value, null included', async () => {
        repository.rows = [
            {
                createdAt: TODAY,
                state: null,
                locked: 0,
                size: 7,
                count: 2,
            },
            {
                createdAt: TODAY,
                state: 'started',
                locked: 1,
                size: 7,
                count: '3',
            },
            {
                createdAt: TODAY,
                state: 'started',
                locked: true,
                size: 8,
                count: 1,
            },
        ];

        const { data } = await create().getMany(query({ groups: [DAYS, 'state', 'locked', 'size'] }), actor);

        expect(data).toEqual([
            {
                createdAt: TODAY,
                state: null,
                locked: false,
                size: 7,
                count: 2,
            },
            {
                createdAt: TODAY,
                state: 'started',
                locked: true,
                size: 7,
                count: 3,
            },
            {
                createdAt: TODAY,
                state: 'started',
                locked: true,
                size: 8,
                count: 1,
            },
        ]);
    });

    it('should never refuse a window without a retention', async () => {
        const long = query({
            filters: gte('createdAt', '1990-01-01T00:00:00.000Z'),
            groups: [{ name: 'bucket', params: ['createdAt', 'month'] }],
        });

        expect((await create().getMany(long, actor)).meta).toEqual({
            from: '1990-01-01T00:00:00.000Z',
            to: NOW,
            bucket: 'month',
            total: 0,
        });

        await expect(create({ retentionDays: 7 }).getMany(long, actor)).rejects.toMatchObject({
            code: ErrorCode.BAD_REQUEST,
            message: 'The window reaches back past the run retention of 7 days.',
        });
    });

    it('should run the scope before it looks into the cache', async () => {
        let isRefused = false;
        const service = create({
            scope: async (input) => {
                if (isRefused) {
                    throw new Error('refused');
                }

                return input;
            },
        });

        await service.getMany(query(), actor);
        isRefused = true;

        await expect(service.getMany(query(), actor)).rejects.toThrow('refused');
    });

    it('should not answer one reach with the answer of another', async () => {
        let realmId = 'a';
        const service = create({ scope: async (input) => appendQueryConditions(input, eq('realmId', realmId)) });

        repository.total = 1;
        await service.getMany(query(), actor);

        realmId = 'b';
        repository.total = 2;

        expect((await service.getMany(query(), actor)).meta.total).toBe(2);
        expect(repository.aggregateCalls).toHaveLength(2);
    });

    it('should not share an answer between two entities on one cache', async () => {
        const cache = new LruStatsCache();

        repository.total = 1;
        await create({ cache }).getMany(query(), actor);

        repository.total = 2;

        expect((await create({ cache }).getMany(query(), actor)).meta.total).toBe(1);
        expect((await create({ cache, schema: buildSchema('job') }).getMany(query(), actor)).meta.total).toBe(2);
    });

    it('should refuse a schema without a name', () => {
        expect(() => create({ schema: defineSchema<Run>({}) })).toThrow(TypeError);
    });
});
