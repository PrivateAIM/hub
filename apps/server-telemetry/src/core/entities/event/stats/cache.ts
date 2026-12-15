/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { LRUCache } from 'lru-cache';
import { STATS_CACHE_MAX_ENTRIES, STATS_CACHE_MAX_ROWS, STATS_CACHE_TTL } from './constants.ts';
import type { EventStatsCacheOptions, EventStatsCacheValue, IEventStatsCache } from './types.ts';

/**
 * In process: server-telemetry runs as one replica, so there is nothing to
 * share through Redis. Several would differ by at most a minute. An expired answer is released
 * when it is read again or pushed out by a limit, so the limits bound the
 * memory, not the ttl.
 */
export class EventStatsCache implements IEventStatsCache {
    protected entries: LRUCache<string, EventStatsCacheValue>;

    constructor(options: EventStatsCacheOptions = {}) {
        const now = options.now ?? (() => new Date());

        this.entries = new LRUCache({
            max: options.maxEntries ?? STATS_CACHE_MAX_ENTRIES,
            maxSize: options.maxRows ?? STATS_CACHE_MAX_ROWS,
            // a size has to be positive: a total and an answer without rows count as one
            sizeCalculation: (value) => (typeof value === 'number' ? 1 : Math.max(value.data.length, 1)),
            ttl: STATS_CACHE_TTL,
            // read the clock on every access instead of reusing it for a millisecond
            ttlResolution: 0,
            perf: { now: () => now().getTime() },
        });
    }

    get(key: string): EventStatsCacheValue | undefined {
        return this.entries.get(key);
    }

    set(key: string, value: EventStatsCacheValue): void {
        this.entries.set(key, value);
    }
}
