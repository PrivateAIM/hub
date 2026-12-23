/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { MemoryEntityRepository } from '@repoly/memory';
import type { MemoryEntityRepositoryOptions } from '@repoly/memory';
import type { IQuery, QueryBuildInput } from '@rapiq/core';
import { isQuery } from '@rapiq/core';
import type { EntityRepositoryFindManyResult, ObjectLiteral } from 'repoly';

/**
 * repoly's in-memory repository with what hub's specs need on top: readable
 * ids (`analysis-1`), the queries a service ran, and the bulk writes of
 * `EntityRepositoryAdapter`.
 */
export class FakeEntityRepository<T extends ObjectLiteral> extends MemoryEntityRepository<T> {
    /**
     * Every query `findMany` received, so a spec can assert the scope a
     * service appended.
     */
    findManyCalls: IQuery[] = [];

    constructor(options: MemoryEntityRepositoryOptions<T> = {}) {
        super({ isId: () => true, ...options });
    }

    override async findMany(query?: QueryBuildInput<T> | IQuery): Promise<EntityRepositoryFindManyResult<T>> {
        if (isQuery(query)) {
            this.findManyCalls.push(query);
        }

        return super.findMany(query);
    }

    // Upstream: tada5hi/repoly#17 (`saveMany` and `removeMany`)
    async saveMany(entities: T[]): Promise<T[]> {
        for (const entity of entities) {
            await this.save(entity);
        }

        return entities;
    }

    async removeMany(entities: T[]): Promise<void> {
        for (const entity of entities) {
            await this.remove(entity);
        }
    }

    /**
     * Single-threaded, so find -> fn -> save is atomic. `fn` works on a copy:
     * a throw leaves the stored row untouched, as a rollback would.
     */
    async updateLocked(id: string, fn: (entity: T) => boolean): Promise<T | null> {
        const entity = await this.findOneById(id);

        return entity && fn(entity) ? this.save(entity) : null;
    }
}
