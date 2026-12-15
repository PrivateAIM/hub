/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { ActorContext } from '@privateaim/server-kit';
import type { EventStatsMeta, EventStatsResponse } from '@privateaim/telemetry-kit';
import type { IEventRepository } from '../types.ts';

export type EventStatsWindow = {
    unit: EventStatsMeta['bucket'],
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

export type EventStatsWindowOptions = {
    now: Date,
    /**
     * How far back events are kept, in days: a window past it is refused.
     * 0 means forever.
     */
    retentionDays: number,
};

/**
 * An answer without its schema description, which the controller adds. Frozen,
 * since the cache hands one object to every caller.
 */
export type EventStatsResult = Pick<EventStatsResponse, 'data'> & {
    meta: Omit<EventStatsMeta, 'schema'>,
};

/**
 * An answer, or the window-independent total several answers share.
 */
export type EventStatsCacheValue = EventStatsResult | number;

export interface IEventStatsCache {
    /**
     * The value held for `key`, else the one `read` answers. A key must select
     * everything its value depends on, the actor and its reach included.
     */
    remember<T extends EventStatsCacheValue>(key: string, read: () => Promise<T>): Promise<T>;
}

export type LruEventStatsCacheOptions = {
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

export type EventStatsServiceContext = {
    repository: Pick<IEventRepository, 'aggregate' | 'count'>,
    /**
     * `EVENT_RETENTION_DAYS`, 0 = forever.
     */
    retentionDays: number,
    /**
     * Defaults to an `LruEventStatsCache`.
     */
    cache?: IEventStatsCache,
    now?: () => Date,
};

export interface IEventStatsService {
    /**
     * Grouped counts over a window plus the window-independent total. The
     * query's `filter`, `group` and `aggregate` decode through the event
     * schema; the first group buckets `createdAt` and the filter bounds it
     * from below. Gated like the list, except that a reach which does not
     * lower counts nothing.
     */
    getMany(query: Record<string, any>, actor: ActorContext): Promise<EventStatsResult>;
}
