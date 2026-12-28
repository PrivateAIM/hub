/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { MemoryEntityRepository } from '@repoly/memory';
import type { MemoryEntityRepositoryOptions } from '@repoly/memory';
import { applyGroupedQuery } from '@rapiq/adapter-memory';
import type { IQuery, QueryBuildInput } from '@rapiq/core';
import { isQuery } from '@rapiq/core';
import type { EntityRepositoryFindManyResult, ObjectLiteral } from 'repoly';

/**
 * repoly's in-memory repository with what hub's specs need on top: readable
 * ids (`analysis-1`), the queries a service ran, and what
 * `EntityRepositoryAdapter` adds to repoly's typeorm repository.
 */
export class FakeEntityRepository<T extends ObjectLiteral> extends MemoryEntityRepository<T> {
    /**
     * Every query `findMany` received, so a spec can assert the scope a
     * service appended.
     */
    findManyCalls: IQuery[] = [];

    /** Every query `aggregate` received. */
    readonly aggregateCalls: IQuery[] = [];

    /** Every query `count` received. */
    readonly countCalls: IQuery[] = [];

    constructor(options: MemoryEntityRepositoryOptions<T> = {}) {
        super({ isId: () => true, ...options });
    }

    override async findMany(query?: QueryBuildInput<T> | IQuery): Promise<EntityRepositoryFindManyResult<T>> {
        if (isQuery(query)) {
            this.findManyCalls.push(query);
        }

        return super.findMany(query);
    }

    /**
     * Single-threaded, so find -> fn -> save is atomic. `fn` works on a copy:
     * a throw leaves the stored row untouched, as a rollback would.
     */
    async updateLocked(id: string, fn: (entity: T) => boolean): Promise<T | null> {
        const entity = await this.findOneById(id);

        return entity && fn(entity) ? this.save(entity) : null;
    }

    async aggregate(query: IQuery): Promise<Record<string, unknown>[]> {
        this.aggregateCalls.push(query);

        return applyGroupedQuery(query, this.getAll()).data;
    }

    async count(query: IQuery): Promise<number> {
        this.countCalls.push(query);

        const { meta } = await super.findMany(query);

        return meta.total;
    }
}
