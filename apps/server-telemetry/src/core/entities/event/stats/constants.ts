/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { QueryParameter } from '../../../query/types.ts';

/**
 * The most buckets one statistic answers, whatever the unit: 31 days of
 * hours, two years of days. Bounds the statement (one row per bucket per
 * group) and the response.
 */
export const STATS_MAX_BUCKETS = 744;

/**
 * How long a statistic is served from the cache (ms).
 */
export const STATS_CACHE_TTL = 60_000;

export const STATS_CACHE_MAX_ENTRIES = 500;

/**
 * The most rows the cache holds over all answers. One answer has up to
 * `STATS_MAX_BUCKETS` rows per group; a larger one than this is not cached.
 */
export const STATS_CACHE_MAX_ROWS = 50_000;

/**
 * The parameters a statistic decodes and advertises.
 */
export const EVENT_STATS_QUERY_PARAMETERS: QueryParameter[] = ['filters', 'groups', 'aggregates'];
