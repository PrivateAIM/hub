/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { appendQueryConditions, narrowReadScope } from '@authup/access';
import { BadRequestError } from '@privateaim/errors';
import type { ActorContext } from '@privateaim/server-kit';
import type { EventStatsRow } from '@privateaim/telemetry-kit';
import { lt } from '@rapiq/core';
import type { IQuery } from '@rapiq/core';
import { decodeQuery } from '../../../query/index.ts';
import { eventSchema } from '../schema.ts';
import { scopeEventRead } from '../scope.ts';
import { EventStatsCache } from './cache.ts';
import { EVENT_STATS_QUERY_PARAMETERS } from './constants.ts';
import type {
    EventStatsResult,
    EventStatsServiceContext,
    IEventStatsCache,
    IEventStatsService,
} from './types.ts';
import { readRecordQuery, resolveStatsWindow, splitWindowConditions } from './window.ts';

const GROUP_KEYS = ['scope', 'name', 'refType'] as const;

/**
 * The cache key of a lowered query, per identity. The decode canonicalized
 * the query already, so two spellings of one filter serialize alike. A RegExp
 * (a grant policy can lower to one) is written out, since JSON reduces it to
 * `{}`.
 */
function buildCacheKey(kind: 'rows' | 'total', actor: ActorContext, query: IQuery): string {
    return JSON.stringify(
        [
            kind,
            actor.identity?.type,
            actor.identity?.id,
            query.filters,
            query.groups,
            query.aggregates,
        ],
        (_key, value) => (value instanceof RegExp ? String(value) : value),
    );
}

function toStatsRow(input: Record<string, unknown>): EventStatsRow {
    const output: EventStatsRow = {
        createdAt: new Date(String(input.createdAt)).toISOString(),
        count: Number(input.count),
    };

    for (const key of GROUP_KEYS) {
        const value = input[key];

        if (typeof value === 'string') {
            output[key] = value;
        }
    }

    return output;
}

export class EventStatsService implements IEventStatsService {
    protected repository: EventStatsServiceContext['repository'];

    protected retentionDays: number;

    protected now: () => Date;

    protected cache: IEventStatsCache;

    constructor(ctx: EventStatsServiceContext) {
        this.repository = ctx.repository;
        this.retentionDays = ctx.retentionDays;
        this.now = ctx.now ?? (() => new Date());
        this.cache = ctx.cache ?? new EventStatsCache({ now: this.now });
    }

    async getMany(query: Record<string, any>, actor: ActorContext): Promise<EventStatsResult> {
        // no pagination parameter is decoded, so a grouped read returns
        // every group rather than a page of them
        const decoded = decodeQuery(query, { schema: eventSchema, parameters: EVENT_STATS_QUERY_PARAMETERS });

        // the gate runs over the query without the caller's window, which is
        // appended afterwards: the total drops that window alone, never a
        // range the gate itself narrowed to. It runs before the cache lookup
        // and the key carries what it produced, since reach is a property of
        // the request, not of the identity
        const split = splitWindowConditions(decoded);
        const scope = await scopeEventRead(split.query, actor);
        const unwindowed = narrowReadScope({ ...scope, ownership: null });
        const scoped = appendQueryConditions(unwindowed, ...split.window);

        const window = resolveStatsWindow(scoped, { now: this.now(), retentionDays: this.retentionDays });

        if (!scoped.aggregates?.value.length) {
            throw new BadRequestError('The query must aggregate count.');
        }

        const key = buildCacheKey('rows', actor, scoped);
        const cached = this.cache.get(key);

        if (typeof cached === 'object') {
            return cached;
        }

        // an open window ends at the read instant, appended after the key is
        // taken, since it moves with every request
        const bounded = window.upperBound ?
            scoped :
            appendQueryConditions(scoped, lt('createdAt', window.to));

        const [rows, total] = await Promise.all([
            this.repository.aggregate(bounded),
            this.countTotal(readRecordQuery(unwindowed), actor),
        ]);

        const result: EventStatsResult = {
            data: rows.map((row) => toStatsRow(row)),
            meta: {
                from: window.from,
                to: window.to,
                bucket: window.unit,
                total,
                retentionDays: this.retentionDays,
            },
        };

        // the cache hands this one object to every caller
        for (const part of [...result.data, result.data, result.meta, result]) {
            Object.freeze(part);
        }

        this.cache.set(key, result);

        return result;
    }

    /**
     * Cached under the query without its window, so switching the window or
     * the bucket unit does not count the table again.
     */
    protected async countTotal(query: IQuery, actor: ActorContext): Promise<number> {
        const key = buildCacheKey('total', actor, query);
        const cached = this.cache.get(key);

        if (typeof cached === 'number') {
            return cached;
        }

        const total = await this.repository.count(query);

        this.cache.set(key, total);

        return total;
    }
}
