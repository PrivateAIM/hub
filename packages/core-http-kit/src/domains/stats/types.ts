/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { ObjectLiteral, QueryBuildInput, SchemaDescription } from '@rapiq/core';
import type { APIRequestOptions } from '../types';

export type StatsBucketUnit = 'hour' | 'day' | 'month';

/**
 * A statistics read: the rows to count (`filters`, with a lower bound on
 * `createdAt`), the grouping (`groups`, first a `bucket(createdAt, <unit>)`)
 * and the measure (`aggregates`, `count` only).
 */
export type EntityStatsQuery<T extends ObjectLiteral> = Pick<QueryBuildInput<T>, 'filters' | 'groups' | 'aggregates'>;

/**
 * One bucket of one group. A key of `G` is present when the query groups by
 * it; `null` is a group of its own.
 */
export type EntityStatsRow<G extends Record<string, any> = Record<never, never>> = Partial<G> & {
    /**
     * The bucket start, an ISO instant in UTC.
     */
    createdAt: string,
    count: number,
};

export type EntityStatsMeta = {
    /**
     * The window start: the lower bound, snapped onto a bucket start.
     */
    from: string,
    /**
     * The window end: the upper bound, else the instant of the read.
     */
    to: string,
    bucket: StatsBucketUnit,
    /**
     * The rows the filter admits without its window.
     */
    total: number,
    /**
     * The vocabulary this read decodes.
     */
    schema: SchemaDescription,
};

/**
 * Not the entity envelope: a row is not an entity. Only buckets holding rows
 * are listed, ordered by bucket, then by the other groups.
 */
export type EntityStatsResponse<G extends Record<string, any> = Record<never, never>> = {
    data: EntityStatsRow<G>[],
    meta: EntityStatsMeta,
};

/**
 * The statistics facet of an entity API (`GET /<entity>/@stats`).
 */
export interface IEntityStatsAPI<T extends ObjectLiteral, G extends Record<string, any> = Record<never, never>> {
    getStats(query?: EntityStatsQuery<T>, options?: APIRequestOptions): Promise<EntityStatsResponse<G>>;
}
