/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type {
    DataSource,
    EntityManager,
    EntityTarget,
    ObjectLiteral,
} from 'typeorm';
import { removeEntityDependents } from 'typeorm-extension';
import { REMOVE_MANY_CHUNK_SIZE } from './constants.ts';

/**
 * Remove the rows of `dependents` the database would otherwise remove by
 * `ON DELETE CASCADE` without their subscribers seeing it, through their
 * repositories (so each publishes its DELETED event), then the parents, in
 * one transaction. Only the listed entity types are walked; every other
 * cascade (and every SET NULL relation) stays with the database.
 */
export async function removeWithDependents<T extends ObjectLiteral>(
    dataSource: DataSource,
    target: EntityTarget<T>,
    entities: T[],
    dependents: ReadonlySet<unknown>,
): Promise<void> {
    await dataSource.transaction(async (manager: EntityManager) => {
        for (const entity of entities) {
            await removeEntityDependents(manager, target, entity, {
                transaction: 'caller',
                chunkSize: REMOVE_MANY_CHUNK_SIZE,
                filter: (metadata) => dependents.has(metadata.target),
            });
        }

        await manager.getRepository(target).remove(entities, { chunk: REMOVE_MANY_CHUNK_SIZE });
    });
}
