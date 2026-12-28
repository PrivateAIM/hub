/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { IQuery, Schema } from '@rapiq/core';
import type { ActorContext } from '../actor/index.ts';

export type StatsBucketUnit = 'hour' | 'day' | 'month';

export type StatsWindow = {
    unit: StatsBucketUnit,
    /**
     * The lower bound, snapped onto the start of its bucket.
     */
    from: string,
    /**
     * The upper bound, else the instant of the read.
     */
    to: string,
    /**
     * Whether the filter carries the upper bound itself. When it does not,
     * `to` is appended as one.
     */
    upperBound: boolean,
};

export type StatsWindowOptions = {
    /**
     * Names the counted entity in a refusal.
     */
    name: string,
    now: Date,
    /**
     * How far back rows are kept, in days: a window past it is refused.
     * Absent or 0 means forever.
     */
    retentionDays?: number,
};

export type StatsGroupValue = string | number | boolean | null;

/**
 * One group: the values of its keys, the bucket start under `createdAt` when
 * the query groups by one, and the count.
 */
export type StatsRow<G extends Record<string, any> = Record<string, StatsGroupValue>> = G & {
    /**
     * An ISO instant in UTC.
     */
    createdAt?: string,
    count: number,
};

/**
 * `from`, `to` and `bucket` are absent when the query groups by no bucket.
 */
export type StatsMeta = {
    from?: string,
    to?: string,
    bucket?: StatsBucketUnit,
    /**
     * The rows the filter admits, without its window when there is one.
     */
    total: number,
};

/**
 * An answer without its schema description, which the controller adds. Frozen,
 * since the cache hands one object to every caller. `M` is what the
 * definition adds to the meta.
 */
export type StatsResult<
    G extends Record<string, any> = Record<string, StatsGroupValue>,
    M extends Record<string, any> = Record<never, never>,
> = {
    data: StatsRow<G>[],
    meta: StatsMeta & M,
};

/**
 * An answer, or the window-independent total several answers share.
 */
export type StatsCacheValue = StatsResult<any, any> | number;

export interface IStatsCache {
    /**
     * The value held for `key`, else the one `read` answers. A key must select
     * everything its value depends on, the entity, the actor and its reach
     * included.
     */
    remember<T extends StatsCacheValue>(key: string, read: () => Promise<T>): Promise<T>;
}

export type LruStatsCacheOptions = {
    now?: () => Date,
    /**
     * Defaults to STATS_CACHE_MAX_ENTRIES.
     */
    maxEntries?: number,
    /**
     * Defaults to STATS_CACHE_MAX_ROWS.
     */
    maxRows?: number,
};

export interface IStatsRepository {
    /**
     * The rows of a grouped query, ordered by its groups: one per group,
     * keyed by the group and aggregate output keys.
     */
    aggregate(query: IQuery): Promise<Record<string, unknown>[]>;

    /**
     * How many rows the query admits.
     */
    count(query: IQuery): Promise<number>;
}

export type StatsDefinition<M extends Record<string, any> = Record<never, never>> = {
    /**
     * The entity's own list schema, whose `groups` and `aggregates` declare
     * what may be grouped and counted. Its name is part of the cache key.
     */
    schema: Schema<any>,
    /**
     * The strict decode of `STATS_QUERY_PARAMETERS`: a key the schema does
     * not allow is refused, never dropped, which would widen the count.
     */
    decode: (query: Record<string, any>, actor: ActorContext) => IQuery | Promise<IQuery>,
    /**
     * The list's own gate, lowered onto the query. A reach no condition can
     * express has to match nothing: a count cannot decide per row.
     */
    scope: (query: IQuery, actor: ActorContext) => Promise<IQuery>,
    repository: IStatsRepository,
    /**
     * How long rows are kept, in days. Absent or 0 means forever.
     */
    retentionDays?: number,
    /**
     * Added to the meta of every answer.
     */
    meta?: M,
    /**
     * Defaults to an `LruStatsCache`.
     */
    cache?: IStatsCache,
    now?: () => Date,
};

/**
 * What a service hands to the statistic of one of its entities.
 */
export type StatsServiceContext = {
    repository: IStatsRepository,
    /**
     * Defaults to an `LruStatsCache`.
     */
    cache?: IStatsCache,
};

export interface IStatsService<
    G extends Record<string, any> = Record<string, StatsGroupValue>,
    M extends Record<string, any> = Record<never, never>,
> {
    /**
     * Grouped counts plus a total; the query's `filter`, `group` and
     * `aggregate` decode through the entity schema. With a bucket of
     * `createdAt` as the first group it counts over time: the filter bounds
     * `createdAt` from below and the total ignores that window. Without one
     * it counts by the current value of the groups. Gated like the list,
     * except that a reach which does not lower counts nothing.
     */
    getMany(query: Record<string, any>, actor: ActorContext): Promise<StatsResult<G, M>>;
}
