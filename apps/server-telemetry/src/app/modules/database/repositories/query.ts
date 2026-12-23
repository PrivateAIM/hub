/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { IQuery } from '@rapiq/core';
import { Query } from '@rapiq/core';
import { TypeormAdapter } from '@rapiq/adapter-typeorm';
import type { TypeormGroupedOutput } from '@rapiq/adapter-typeorm';
import type { ObjectLiteral, SelectQueryBuilder } from 'typeorm';
import type { EntityRepositoryFindManyResult } from 'repoly';

type ApplyQueryOptions = { caseSensitive?: string[] };

function createAdapter(queryBuilder: SelectQueryBuilder<any>): TypeormAdapter {
    return new TypeormAdapter({
        queryBuilder,
        relations: {
            onJoin: (_path, alias, qb) => {
                if (qb.expressionMap.groupBys.length > 0) {
                    qb.addGroupBy(`${alias}.id`);
                }
            },
        },
    });
}

/**
 * Apply a decoded rapiq query (IR) to the given TypeORM query builder, for
 * a read of the caller's own (`getCount()`). Schema allow-lists, defaults
 * and pagination bounds were already applied at decode time (`decodeQuery`
 * in core/query). `caseSensitive` lists the full paths compared
 * byte-exactly instead of through `lower()`.
 */
export function applyQuery(
    queryBuilder: SelectQueryBuilder<any>,
    query?: IQuery,
    options: ApplyQueryOptions = {},
): void {
    createAdapter(queryBuilder).execute(query ?? new Query({}), { caseSensitive: options.caseSensitive });
}

// Upstream: tada5hi/repoly#18 (local copy until @repoly/typeorm passes `caseSensitive`)

/**
 * Read the entities a decoded rapiq query (IR) selects, with their total
 * before pagination and the pagination the adapter applied, in one adapter
 * call (`execute()`, `getManyAndCount()`, then the output's `complete()`).
 * `caseSensitive` as for {@link applyQuery}.
 */
export async function findManyAndCount<T extends ObjectLiteral>(
    queryBuilder: SelectQueryBuilder<T>,
    query?: IQuery,
    options: ApplyQueryOptions = {},
): Promise<EntityRepositoryFindManyResult<T>> {
    const adapter = createAdapter(queryBuilder);

    const [data, total] = await adapter.findManyAndCount<T>(
        query ?? new Query({}),
        { caseSensitive: options.caseSensitive },
    );

    return {
        data,
        meta: {
            total,
            limit: adapter.pagination.limit,
            offset: adapter.pagination.offset,
        },
    };
}

/**
 * Apply a decoded grouped query (groups and/or aggregates). Run
 * `getRawMany()` afterwards and hand the rows to the returned `normalize`.
 * No join hook: the adapter hydrates no relation on a grouped query and
 * renders a to-many filter as a correlated EXISTS, so no join row reaches the
 * grouping.
 */
export function applyGroupedQuery(
    queryBuilder: SelectQueryBuilder<any>,
    query: IQuery,
    options: ApplyQueryOptions = {},
): TypeormGroupedOutput {
    const adapter = new TypeormAdapter({ queryBuilder });

    return adapter.executeGrouped(query, { caseSensitive: options.caseSensitive });
}
