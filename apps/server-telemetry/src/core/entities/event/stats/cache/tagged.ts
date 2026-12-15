/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { createHash } from 'node:crypto';
import type { ITaggedCache } from '@rapiq/cache';
import { STATS_CACHE_TTL } from '../constants.ts';
import type { EventStatsCacheValue, IEventStatsCache } from '../types.ts';

/**
 * Shared by every replica through Redis; a Redis failure falls through to the
 * read. Entries carry no tags and expire by ttl alone: a tag bumped per stored
 * event would empty the cache all the time. Not for a service without Redis,
 * since the memory driver of the tagged cache has no size limit.
 */
export class TaggedEventStatsCache implements IEventStatsCache {
    protected cache: Pick<ITaggedCache, 'remember'>;

    constructor(cache: Pick<ITaggedCache, 'remember'>) {
        this.cache = cache;
    }

    async remember<T extends EventStatsCacheValue>(key: string, read: () => Promise<T>): Promise<T> {
        // the key holds the whole lowered query, ids included: hashed, it stays short and out of Redis' key space
        const digest = createHash('sha256').update(key).digest('hex');

        return this.cache.remember(`event-stats:${digest}`, read, { tags: () => [], ttl: STATS_CACHE_TTL });
    }
}
