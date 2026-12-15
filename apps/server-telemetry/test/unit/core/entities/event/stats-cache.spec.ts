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
import type { EventStatsResult } from '../../../../../src/core/entities/event/stats/index.ts';

const START = Date.UTC(2026, 8, 23);

function buildAnswer(rows: number): EventStatsResult {
    return {
        data: Array.from({ length: rows }, () => ({ createdAt: '2026-09-23T00:00:00.000Z', count: 1 })),
        meta: {
            from: '2026-09-23T00:00:00.000Z',
            to: '2026-09-24T00:00:00.000Z',
            bucket: 'hour',
            total: rows,
            retentionDays: 7,
        },
    };
}

describe('EventStatsCache', () => {
    let time: number;
    let cache: EventStatsCache;

    beforeEach(() => {
        time = START;
        cache = new EventStatsCache({ now: () => new Date(time), maxEntries: 2 });
    });

    it('should drop an entry after its ttl', () => {
        cache.set('a', 1);

        time = START + STATS_CACHE_TTL;
        expect(cache.get('a')).toBe(1);

        time = START + STATS_CACHE_TTL + 1;
        expect(cache.get('a')).toBeUndefined();
    });

    it('should not extend the ttl by a read', () => {
        cache.set('a', 1);

        time = START + STATS_CACHE_TTL - 1;
        expect(cache.get('a')).toBe(1);

        time = START + STATS_CACHE_TTL + 1;
        expect(cache.get('a')).toBeUndefined();
    });

    it('should drop the least recently read entry past its limit', () => {
        cache.set('a', 1);
        cache.set('b', 2);
        cache.get('a');
        cache.set('c', 3);

        expect(cache.get('a')).toBe(1);
        expect(cache.get('b')).toBeUndefined();
        expect(cache.get('c')).toBe(3);
    });

    it('should count a rewritten entry once', () => {
        cache.set('a', 1);
        cache.set('b', 2);
        cache.set('a', 3);

        expect(cache.get('a')).toBe(3);
        expect(cache.get('b')).toBe(2);
    });

    it('should bound the rows it holds over all answers', () => {
        cache = new EventStatsCache({ maxEntries: 10, maxRows: 10 });

        cache.set('a', buildAnswer(4));
        cache.set('b', buildAnswer(4));
        expect(cache.get('a')).toBeDefined();

        cache.set('c', buildAnswer(4));

        expect(cache.get('a')).toBeDefined();
        expect(cache.get('b')).toBeUndefined();
        expect(cache.get('c')).toBeDefined();
    });

    it('should not hold an answer larger than the row limit', () => {
        cache = new EventStatsCache({ maxEntries: 10, maxRows: 10 });

        cache.set('a', 1);
        cache.set('b', buildAnswer(11));

        expect(cache.get('a')).toBe(1);
        expect(cache.get('b')).toBeUndefined();
    });

    it('should hold an answer without rows', () => {
        const answer = buildAnswer(0);

        cache.set('a', answer);

        expect(cache.get('a')).toBe(answer);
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
