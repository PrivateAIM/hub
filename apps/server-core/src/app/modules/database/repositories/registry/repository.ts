/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { Registry } from '@privateaim/core-kit';
import { EntityRepositoryAdapter } from '@privateaim/server-db-kit';
import type { Repository } from 'typeorm';
import { RegistryEntity, RegistryProjectEntity } from '../../../../../adapters/database/entities/index.ts';
import type { IRegistryRepository } from '../../../../../core/index.ts';
import { removeWithDependents } from '../dependents.ts';

/**
 * The rows of a registry the database would otherwise remove by `ON DELETE
 * CASCADE` without their subscribers seeing it: its projects. Nodes and
 * analyses pointing at it are SET NULL by the database.
 */
const REGISTRY_DEPENDENTS = new Set<unknown>([RegistryProjectEntity]);

export class RegistryRepositoryAdapter extends EntityRepositoryAdapter<Registry> implements IRegistryRepository {
    constructor(repository: Repository<Registry>) {
        super(repository, {
            alias: 'registry',
            target: RegistryEntity,
            entity: 'registry',
        });
    }

    async findOneWithSecret(id: string): Promise<Registry | null> {
        const qb = this.repository.createQueryBuilder('registry')
            .addSelect(['registry.accountSecret'])
            .where('registry.id = :id', { id });

        return qb.getOne();
    }

    override async remove(entity: Registry): Promise<void> {
        await this.removeMany([entity]);
    }

    override async removeMany(entities: Registry[]): Promise<void> {
        await removeWithDependents(this.repository, entities, REGISTRY_DEPENDENTS);
    }
}
