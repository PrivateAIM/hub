/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { appendQueryConditions } from '@authup/access';
import { BadRequestError } from '@privateaim/errors';
import { lt } from '@rapiq/core';
import type { IQuery, Schema } from '@rapiq/core';
import type { ActorContext } from '../actor/index.ts';
import { LruStatsCache } from './cache/index.ts';
import type {
    IStatsCache,
    IStatsService,
    StatsDefinition,
    StatsGroupValue,
    StatsMeta,
    StatsResult,
} from './types.ts';
import {
    isBucketedQuery,
    readRecordQuery,
    resolveStatsWindow,
    splitWindowConditions,
} from './window.ts';

/**
 * A driver row onto the wire: the bucket as an ISO instant, a boolean column
 * as a boolean (mysql and sqlite answer 0 and 1) and `null` kept, since a
 * column without a value is a group of its own.
 */
function toStatsRow(input: Record<string, unknown>, query: IQuery, schema: Schema<any>): Record<string, StatsGroupValue> {
    const output: Record<string, StatsGroupValue> = { count: Number(input.count) };

    for (const group of query.groups?.value ?? []) {
        const value = input[group.key];

        if (group.lowering?.fn === 'bucket') {
            output[group.key] = new Date(String(value)).toISOString();
        } else if (value === null || typeof value === 'undefined') {
            output[group.key] = null;
        } else if (schema.types?.[group.key]?.type === 'boolean') {
            output[group.key] = Boolean(value);
        } else {
            output[group.key] = typeof value === 'number' || typeof value === 'boolean' ? value : String(value);
        }
    }

    return output;
}

export class StatsService<
    G extends Record<string, any> = Record<string, StatsGroupValue>,
    M extends Record<string, any> = Record<never, never>,
> implements IStatsService<G, M> {
    protected definition: StatsDefinition<M>;

    protected name: string;

    protected now: () => Date;

    protected cache: IStatsCache;

    constructor(definition: StatsDefinition<M>) {
        if (!definition.schema.name) {
            throw new TypeError('A statistic requires a named schema: the name keeps its answers apart in a shared cache.');
        }

        this.definition = definition;
        this.name = definition.schema.name;
        this.now = definition.now ?? (() => new Date());
        this.cache = definition.cache ?? new LruStatsCache({ now: this.now });
    }

    async getMany(query: Record<string, any>, actor: ActorContext): Promise<StatsResult<G, M>> {
        // no pagination parameter is decoded, so a grouped read returns
        // every group rather than a page of them
        const decoded = await this.definition.decode(query, actor);

        if (!decoded.groups?.value.length) {
            throw new BadRequestError('The query must group by at least one key.');
        }

        if (!decoded.aggregates?.value.length) {
            throw new BadRequestError('The query must aggregate count.');
        }

        return isBucketedQuery(decoded) ?
            this.countByBucket(decoded, actor) :
            this.countByGroup(decoded, actor);
    }

    /**
     * Counts over time, within a window.
     */
    protected async countByBucket(query: IQuery, actor: ActorContext): Promise<StatsResult<G, M>> {
        // the gate runs over the query without the caller's window, which is
        // appended afterwards: the total drops that window alone, never a
        // range the gate itself narrowed to. It runs before the cache lookup
        // and the key carries what it produced, since reach is a property of
        // the request, not of the identity
        const split = splitWindowConditions(query);
        const unwindowed = await this.definition.scope(split.query, actor);
        const scoped = appendQueryConditions(unwindowed, ...split.window);

        const window = resolveStatsWindow(scoped, {
            name: this.name,
            now: this.now(),
            retentionDays: this.definition.retentionDays,
        });

        return this.cache.remember(this.buildCacheKey('rows', actor, scoped), async () => {
            // an open window ends at the read instant, appended after the key is
            // taken, since it moves with every request
            const bounded = window.upperBound ?
                scoped :
                appendQueryConditions(scoped, lt('createdAt', window.to));

            const [rows, total] = await Promise.all([
                this.definition.repository.aggregate(bounded),
                this.countTotal(readRecordQuery(unwindowed), actor),
            ]);

            return this.buildResult(rows, scoped, {
                from: window.from,
                to: window.to,
                bucket: window.unit,
                total,
            });
        });
    }

    /**
     * Counts by the current value of the groups. A range on `createdAt` is a
     * filter like any other here, so the rows sum up to the total.
     */
    protected async countByGroup(query: IQuery, actor: ActorContext): Promise<StatsResult<G, M>> {
        const scoped = await this.definition.scope(query, actor);

        return this.cache.remember(this.buildCacheKey('rows', actor, scoped), async () => {
            const rows = await this.definition.repository.aggregate(scoped);

            return this.buildResult(rows, scoped, { total: rows.reduce((total, row) => total + Number(row.count), 0) });
        });
    }

    protected buildResult(rows: Record<string, unknown>[], query: IQuery, meta: StatsMeta): StatsResult<G, M> {
        // the schema's `groups` decide the keys of a row, `G` names them
        const result = {
            data: rows.map((row) => toStatsRow(row, query, this.definition.schema)),
            meta: { ...meta, ...this.definition.meta },
        } as unknown as StatsResult<G, M>;

        // the in-process cache hands this one object to every caller
        for (const part of [...result.data, result.data, result.meta, result]) {
            Object.freeze(part);
        }

        return result;
    }

    /**
     * Cached under the query without its window, so switching the window or
     * the bucket unit does not count the table again.
     */
    protected async countTotal(query: IQuery, actor: ActorContext): Promise<number> {
        return this.cache.remember(
            this.buildCacheKey('total', actor, query),
            () => this.definition.repository.count(query),
        );
    }

    /**
     * The cache key of a lowered query, per entity and identity. The decode
     * canonicalized the query already, so two spellings of one filter
     * serialize alike. A RegExp (a grant policy can lower to one) is written
     * out, since JSON reduces it to `{}`.
     */
    protected buildCacheKey(kind: 'rows' | 'total', actor: ActorContext, query: IQuery): string {
        return JSON.stringify(
            [
                this.name,
                kind,
                actor.identity?.type,
                actor.identity?.id,
                query.filters,
                query.groups,
                query.aggregates,
            ],
            (_key, value) => (value instanceof RegExp ? String(value) : value),
        );
    }
}
