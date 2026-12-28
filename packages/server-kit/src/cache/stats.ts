/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { IContainer } from 'eldin';
import type { IStatsCache } from '../core/stats/index.ts';
import { LruStatsCache, TaggedStatsCache } from '../core/stats/index.ts';
import { RedisClientInjectionKey } from '../redis/constants';
import { TaggedCacheInjectionKey } from './constants';

/**
 * The cache the statistics of a service share: over Redis when there is one,
 * else in process, since the memory driver of the tagged cache has no size
 * limit.
 */
export function createStatsCache(container: IContainer): IStatsCache {
    const tagged = container.tryResolve(TaggedCacheInjectionKey);

    return tagged.success && container.tryResolve(RedisClientInjectionKey).success ?
        new TaggedStatsCache(tagged.data) :
        new LruStatsCache();
}
