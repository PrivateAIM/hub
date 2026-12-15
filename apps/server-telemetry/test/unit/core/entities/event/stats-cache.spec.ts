/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { createRedisClient, createTaggedCache } from '@privateaim/server-kit';
import {
    beforeEach,
    describe,
    expect,
    it,
} from 'vitest';
import { LruEventStatsCache, STATS_CACHE_TTL, TaggedEventStatsCache } from '../../../../../src/core/entities/event/stats/index.ts';
import type { EventStatsCacheValue, EventStatsResult, IEventStatsCache } from '../../../../../src/core/entities/event/stats/index.ts';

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

/** Whether the cache answered, with a value the read would not have given. */
async function has(cache: IEventStatsCache, key: string): Promise<boolean> {
    let reads = 0;

    await cache.remember<EventStatsCacheValue>(key, async () => {
        reads++;

        throw new Error('missed');
    }).catch(() => undefined);

    return reads === 0;
}

const put = (cache: IEventStatsCache, key: string, value: EventStatsCacheValue) => cache.remember(key, async () => value);

describe('LruEventStatsCache', () => {
    let time: number;
    let cache: LruEventStatsCache;

    beforeEach(() => {
        time = START;
        cache = new LruEventStatsCache({ now: () => new Date(time), maxEntries: 2 });
    });

    it('should read once and answer the same value again', async () => {
        const answer = buildAnswer(0);

        expect(await put(cache, 'a', answer)).toBe(answer);
        expect(await put(cache, 'a', buildAnswer(1))).toBe(answer);
    });

    it('should not keep a failed read', async () => {
        await expect(cache.remember('a', async () => {
            throw new Error('database');
        })).rejects.toThrow('database');

        expect(await has(cache, 'a')).toBe(false);
    });

    it('should drop an entry after its ttl, whether it was read or not', async () => {
        await put(cache, 'a', 1);

        time = START + STATS_CACHE_TTL;
        expect(await has(cache, 'a')).toBe(true);

        time = START + STATS_CACHE_TTL + 1;
        expect(await has(cache, 'a')).toBe(false);
    });

    it('should drop the least recently read entry past its limit', async () => {
        await put(cache, 'a', 1);
        await put(cache, 'b', 2);
        await has(cache, 'a');
        await put(cache, 'c', 3);

        expect(await has(cache, 'a')).toBe(true);
        expect(await has(cache, 'b')).toBe(false);
        expect(await has(cache, 'c')).toBe(true);
    });

    it('should bound the rows it holds over all answers', async () => {
        cache = new LruEventStatsCache({ maxEntries: 10, maxRows: 10 });

        await put(cache, 'a', buildAnswer(4));
        await put(cache, 'b', buildAnswer(4));
        await has(cache, 'a');
        await put(cache, 'c', buildAnswer(4));

        expect(await has(cache, 'a')).toBe(true);
        expect(await has(cache, 'b')).toBe(false);
        expect(await has(cache, 'c')).toBe(true);
    });

    it('should answer but not hold an answer larger than the row limit', async () => {
        cache = new LruEventStatsCache({ maxEntries: 10, maxRows: 10 });

        const answer = buildAnswer(11);

        await put(cache, 'a', 1);

        expect(await put(cache, 'b', answer)).toBe(answer);
        expect(await has(cache, 'a')).toBe(true);
        expect(await has(cache, 'b')).toBe(false);
    });

    it('should hold 500 entries by default', async () => {
        cache = new LruEventStatsCache();

        for (let i = 0; i < 501; i++) {
            await put(cache, `${i}`, i);
        }

        expect(await has(cache, '0')).toBe(false);
        expect(await has(cache, '1')).toBe(true);
        expect(await has(cache, '500')).toBe(true);
    });
});

describe('TaggedEventStatsCache', () => {
    it('should read once per key and share the answer between instances', async () => {
        const tagged = createTaggedCache({ prefix: 'test', onError: () => undefined });
        const first = new TaggedEventStatsCache(tagged.cache);
        const second = new TaggedEventStatsCache(tagged.cache);

        await put(first, 'a', buildAnswer(2));

        expect(await put(second, 'a', buildAnswer(3))).toEqual(buildAnswer(2));
        expect(await has(second, 'b')).toBe(false);

        await tagged.dispose();
    });

    it('should answer from the read while redis is unreachable', async () => {
        // port 1 refuses every connection
        const redis = createRedisClient({ url: 'redis://127.0.0.1:1', options: { lazyConnect: true } });
        const errors: unknown[] = [];
        const tagged = createTaggedCache({
            redis, 
            prefix: 'test', 
            onError: (error) => {
                errors.push(error);
            }, 
        });
        const cache = new TaggedEventStatsCache(tagged.cache);

        await tagged.ready();

        expect(await put(cache, 'a', 1)).toBe(1);
        expect(await put(cache, 'a', 2)).toBe(2);
        expect(errors.length).toBeGreaterThan(0);

        await tagged.dispose();
        redis.disconnect();
    });
});
