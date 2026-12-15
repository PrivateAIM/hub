/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import {
    beforeEach,
    describe,
    expect,
    it,
} from 'vitest';
import { EventStatsCache, STATS_CACHE_TTL } from '../../../../../src/core/entities/event/stats/index.ts';

class InspectableEventStatsCache extends EventStatsCache {
    keys(): string[] {
        return this.entries.keys().toArray();
    }
}

describe('EventStatsCache', () => {
    let time: number;
    let cache: EventStatsCache;

    beforeEach(() => {
        time = 0;
        cache = new EventStatsCache({ now: () => new Date(time), maxEntries: 2 });
    });

    it('should drop an entry after its ttl', () => {
        cache.set('a', 1);

        time = STATS_CACHE_TTL - 1;
        expect(cache.get('a')).toBe(1);

        time = STATS_CACHE_TTL;
        expect(cache.get('a')).toBeUndefined();
    });

    it('should release every expired entry on the next write', () => {
        const inspectable = new InspectableEventStatsCache({ now: () => new Date(time), maxEntries: 10 });

        inspectable.set('a', 1);
        inspectable.set('b', 2);

        time = 1;
        inspectable.set('c', 3);

        time = STATS_CACHE_TTL;
        inspectable.set('d', 4);

        expect(inspectable.keys()).toEqual(['c', 'd']);
    });

    it('should drop the oldest entry past its limit', () => {
        cache.set('a', 1);
        cache.set('b', 2);
        cache.set('c', 3);

        expect(cache.get('a')).toBeUndefined();
        expect(cache.get('b')).toBe(2);
        expect(cache.get('c')).toBe(3);
    });

    it('should count a rewritten entry once and as the newest', () => {
        cache.set('a', 1);
        cache.set('b', 2);
        cache.set('a', 3);
        cache.set('c', 4);

        expect(cache.get('a')).toBe(3);
        expect(cache.get('b')).toBeUndefined();
    });

    it('should hold 500 entries by default', () => {
        cache = new EventStatsCache();

        for (let i = 0; i < 501; i++) {
            cache.set(`${i}`, i);
        }

        expect(cache.get('0')).toBeUndefined();
        expect(cache.get('1')).toBe(1);
        expect(cache.get('500')).toBe(500);
    });
});
