/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { LRUCache } from 'lru-cache';
import { STATS_CACHE_MAX_ENTRIES, STATS_CACHE_MAX_ROWS, STATS_CACHE_TTL } from '../constants.ts';
import type { EventStatsCacheValue, IEventStatsCache, LruEventStatsCacheOptions } from '../types.ts';

/**
 * In process, for a service without Redis. An expired answer is released when
 * it is read again or pushed out by a limit, so the limits bound the memory,
 * not the ttl.
 */
export class LruEventStatsCache implements IEventStatsCache {
    // one store for answers and totals; a key names its kind, see `remember`
    protected entries: LRUCache<string, any>;

    constructor(options: LruEventStatsCacheOptions = {}) {
        const now = options.now ?? (() => new Date());

        this.entries = new LRUCache<string, any>({
            max: options.maxEntries ?? STATS_CACHE_MAX_ENTRIES,
            maxSize: options.maxRows ?? STATS_CACHE_MAX_ROWS,
            // a size has to be positive: a total and an answer without rows count as one
            sizeCalculation: (value: EventStatsCacheValue) => (typeof value === 'number' ? 1 : Math.max(value.data.length, 1)),
            ttl: STATS_CACHE_TTL,
            // read the clock on every access instead of reusing it for a millisecond
            ttlResolution: 0,
            perf: { now: () => now().getTime() },
        });
    }

    async remember<T extends EventStatsCacheValue>(key: string, read: () => Promise<T>): Promise<T> {
        const cached: T | undefined = this.entries.get(key);

        if (typeof cached !== 'undefined') {
            return cached;
        }

        const value = await read();

        this.entries.set(key, value);

        return value;
    }
}
