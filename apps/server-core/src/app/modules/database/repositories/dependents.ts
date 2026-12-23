/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { REMOVE_MANY_CHUNK_SIZE } from '@privateaim/server-db-kit';
import type { ObjectLiteral, Repository } from 'typeorm';
import { removeEntityDependents } from 'typeorm-extension';

// Upstream: tada5hi/repoly#16 (`remove` runs `beforeRemove` outside of a transaction)

/**
 * Remove the rows of `dependents` the database would otherwise remove by
 * `ON DELETE CASCADE` without their subscribers seeing it, through their
 * repositories (so each publishes its DELETED event), then the parents, in
 * one transaction. Only the listed entity types are walked; every other
 * cascade (and every SET NULL relation) stays with the database.
 *
 * Not repoly's `beforeRemove` hook: a parent that cannot be removed would
 * already have lost its dependents.
 */
export async function removeWithDependents<T extends ObjectLiteral & { id: string }>(
    repository: Repository<T>,
    entities: T[],
    dependents: ReadonlySet<unknown>,
): Promise<void> {
    const { target } = repository;
    const ids = entities.map((entity) => entity.id);

    await repository.manager.transaction(async (manager) => {
        for (const entity of entities) {
            await removeEntityDependents(manager, target, entity, {
                transaction: 'caller',
                chunkSize: REMOVE_MANY_CHUNK_SIZE,
                filter: (metadata) => dependents.has(metadata.target),
            });
        }

        await manager.withRepository(repository).remove(entities, { chunk: REMOVE_MANY_CHUNK_SIZE });
    });

    // typeorm clears it, the repository contract keeps it
    entities.forEach((entity, index) => {
        entity.id = ids[index];
    });
}
