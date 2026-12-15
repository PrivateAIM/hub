/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { STATS_CACHE_MAX_ENTRIES, STATS_CACHE_TTL } from './constants.ts';
import type { EventStatsCacheOptions, EventStatsCacheValue, IEventStatsCache } from './types.ts';

/**
 * In process on purpose: a replica answers at most a minute behind another
 * one, which is not worth a Redis round trip.
 */
export class EventStatsCache implements IEventStatsCache {
    protected entries: Map<string, { value: EventStatsCacheValue, expiresAt: number }>;

    protected now: () => Date;

    protected maxEntries: number;

    constructor(options: EventStatsCacheOptions = {}) {
        this.entries = new Map();
        this.now = options.now ?? (() => new Date());
        this.maxEntries = options.maxEntries ?? STATS_CACHE_MAX_ENTRIES;
    }

    get(key: string): EventStatsCacheValue | undefined {
        const entry = this.entries.get(key);

        if (!entry) {
            return undefined;
        }

        if (entry.expiresAt <= this.now().getTime()) {
            this.entries.delete(key);

            return undefined;
        }

        return entry.value;
    }

    set(key: string, value: EventStatsCacheValue): void {
        // a Map iterates in insertion order, so the first key is the oldest
        this.entries.delete(key);
        this.entries.set(key, { value, expiresAt: this.now().getTime() + STATS_CACHE_TTL });

        if (this.entries.size <= this.maxEntries) {
            return;
        }

        const [oldest] = this.entries.keys();

        this.entries.delete(oldest);
    }
}
