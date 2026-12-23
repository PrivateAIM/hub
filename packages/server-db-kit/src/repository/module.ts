/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { TypeormEntityRepositoryOptions } from '@repoly/typeorm';
import { TypeormEntityRepository } from '@repoly/typeorm';
import type { ObjectLiteral } from 'repoly';
import { isUUID } from 'repoly';
import type { Repository } from 'typeorm';

/**
 * The base of hub's repository adapters: repoly's typeorm repository with
 * the locked update on top.
 *
 * A subclass whose constructor takes more than the typeorm repository has to
 * override `withManager`, or `updateLocked`, `transaction` and a removal with
 * `beforeRemove` throw.
 */
export abstract class EntityRepositoryAdapter<
    T extends ObjectLiteral,
> extends TypeormEntityRepository<T> {
    protected constructor(repository: Repository<T>, options: TypeormEntityRepositoryOptions) {
        super(repository, {
            // A name is not unique in most of hub's entities.
            nameProperty: false,
            // A malformed id is a 400 on postgres and a 404 elsewhere: let
            // postgres refuse it instead of answering null before the query.
            isId: (value) => isUUID(value) || this.dataSource.options.type === 'postgres',
            ...options,
        });
    }

    /**
     * Read one row under a write lock, let `fn` check and mutate it, and save
     * it, in one transaction. A status transition then evaluates its guard on
     * the row as it is now, not on an earlier read: two replicas cannot both
     * pass a `canStart`, and a late worker event cannot write an older status
     * back (`save()` diffs against the database, so a stale in-memory status
     * is written as if it were a change).
     *
     * Not `repository.update()`: that bypasses the subscribers, which publish
     * the realtime and audit domain events.
     *
     * `fn` returns true to save, false to leave the row untouched; a throw
     * rolls back. It is synchronous on purpose: nothing may be awaited (e.g. a
     * dispatch) while the lock is held; dispatch after this resolves, i.e.
     * after the commit. Resolves the saved row, or null when the row is
     * missing or `fn` declined.
     *
     * better-sqlite3 has no row locks, so it runs unlocked there and is NOT
     * race safe: accepted for a dev/test driver.
     */
    async updateLocked(id: string, fn: (entity: T) => boolean): Promise<T | null> {
        return this.transaction(async (repository) => {
            const entity = await repository.findOneById(id);

            if (!entity || !fn(entity)) {
                return null;
            }

            return repository.save(entity);
        }, { lock: 'write' });
    }
}
