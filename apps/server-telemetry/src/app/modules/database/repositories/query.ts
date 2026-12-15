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
import type { SelectQueryBuilder } from 'typeorm';
import type { EntityRepositoryPaginationMeta } from '@privateaim/server-kit';

type ApplyQueryOptions = { caseSensitive?: string[] };

/**
 * Apply a decoded rapiq query (IR) to the given TypeORM query builder.
 * Schema allow-lists, defaults and pagination bounds were already applied
 * at decode time (`decodeQuery` in core/query) — this helper only executes
 * the IR. `caseSensitive` lists the full paths compared byte-exactly instead
 * of through `lower()`. Returns the applied pagination for the response meta block.
 */
export function applyQuery(
    queryBuilder: SelectQueryBuilder<any>,
    query?: IQuery,
    options: ApplyQueryOptions = {},
): { pagination: EntityRepositoryPaginationMeta } {
    const adapter = new TypeormAdapter({
        queryBuilder,
        relations: {
            onJoin: (_path, alias, qb) => {
                if (qb.expressionMap.groupBys.length > 0) {
                    qb.addGroupBy(`${alias}.id`);
                }
            },
        },
    });

    const { pagination } = adapter.execute(query ?? new Query({}), { caseSensitive: options.caseSensitive });

    return { pagination };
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
