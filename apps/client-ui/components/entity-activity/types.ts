/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { EntityStatsLoadFn } from '@authup/client-web-admin';

/** The query of a statistic over time, as authup's `useEntityStats` builds it. */
export type EntityActivityQuery = Parameters<EntityStatsLoadFn>[0];

/**
 * What a statistic of hub answers. The keys of the window are optional: a
 * read that groups by no time bucket has none.
 */
export type EntityActivityResponse = {
    data: { createdAt?: string, count: number }[],
    meta: Partial<Pick<EntityActivityBuckets['meta'], 'from' | 'to' | 'bucket'>> &
        Pick<EntityActivityBuckets['meta'], 'total' | 'schema'>,
};

/** What `useEntityStats` holds: an answer grouped by a time bucket. */
export type EntityActivityBuckets = Awaited<ReturnType<EntityStatsLoadFn>>;

/** The statistic of one entity, e.g. `client.project.getStats`. */
export type EntityActivityLoadFn = (query: EntityActivityQuery) => Promise<EntityActivityResponse>;

export type EntityActivityBox = {
    key: string,
    label: string,
    value: string,
    hint: string,
};
