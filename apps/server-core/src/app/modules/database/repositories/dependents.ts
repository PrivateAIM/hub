/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { EntityManager, EntityTarget, ObjectLiteral } from 'typeorm';
import { removeEntityDependents } from 'typeorm-extension';

/**
 * Remove the rows of `dependents` the database would otherwise remove by
 * `ON DELETE CASCADE` without their subscribers seeing it, through their
 * repositories, so each publishes its DELETED event. Only the listed entity
 * types are walked; every other cascade (and every SET NULL relation) stays
 * with the database.
 *
 * For the `beforeRemove` hook of the parent's repository: the caller owns the
 * transaction.
 */
export async function removeDependents<T extends ObjectLiteral>(
    manager: EntityManager,
    target: EntityTarget<T>,
    entity: T,
    dependents: ReadonlySet<unknown>,
): Promise<void> {
    await removeEntityDependents(manager, target, entity, {
        transaction: 'caller',
        filter: (metadata) => dependents.has(metadata.target),
    });
}
