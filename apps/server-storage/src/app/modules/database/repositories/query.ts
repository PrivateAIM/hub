/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { IQuery } from '@rapiq/core';
import { Query } from '@rapiq/core';
import { TypeormAdapter } from '@rapiq/adapter-typeorm';
import type { ObjectLiteral, SelectQueryBuilder } from 'typeorm';
import type { EntityRepositoryFindManyResult } from '@privateaim/server-kit';

/**
 * Read the entities a decoded rapiq query (IR) selects, with their total
 * before pagination and the pagination the adapter applied, in one adapter
 * call (`execute()`, `getManyAndCount()`, then the output's `complete()`).
 * Schema allow-lists, defaults and pagination bounds were already applied
 * at decode time (`decodeQuery` in core/query).
 *
 * Joins triggered by the parsed relations replicate the DISTINCT-id
 * pattern: when the builder already groups by the root id, every join
 * contributes its own `GROUP BY <alias>.id`.
 */
export async function findManyAndCount<T extends ObjectLiteral>(
    queryBuilder: SelectQueryBuilder<T>,
    query?: IQuery,
): Promise<EntityRepositoryFindManyResult<T>> {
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

    // With a join and a page the adapter projects the paging id and sort
    // columns a sparse fieldset omits (@rapiq/adapter-typeorm >= 2.7).
    const [data, total] = await adapter.findManyAndCount<T>(query ?? new Query({}));

    return {
        data,
        meta: {
            total,
            limit: adapter.pagination.limit,
            offset: adapter.pagination.offset,
        },
    };
}
