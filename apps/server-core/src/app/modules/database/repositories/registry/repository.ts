/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { IQuery } from '@rapiq/core';
import type { Registry } from '@privateaim/core-kit';
import type { DataSource, Repository } from 'typeorm';
import {
    validateEntityJoinColumns,
} from 'typeorm-extension';
import { RegistryEntity, RegistryProjectEntity } from '../../../../../adapters/database/entities/index.ts';
import type {
    EntityPersistContext,
    EntityRepositoryFindManyResult,
} from '@privateaim/server-kit';
import type {
    IRegistryRepository,
} from '../../../../../core/index.ts';
import { removeWithDependents } from '../dependents.ts';
import { findManyAndCount } from '../query.ts';

/**
 * The rows of a registry the database would otherwise remove by `ON DELETE
 * CASCADE` without their subscribers seeing it: its projects. Nodes and
 * analyses pointing at it are SET NULL by the database.
 */
const REGISTRY_DEPENDENTS = new Set<unknown>([RegistryProjectEntity]);

export class RegistryRepositoryAdapter implements IRegistryRepository {
    protected dataSource: DataSource;

    protected repository: Repository<RegistryEntity>;

    constructor(dataSource: DataSource) {
        this.dataSource = dataSource;
        this.repository = dataSource.getRepository(RegistryEntity);
    }

    async findMany(query: IQuery): Promise<EntityRepositoryFindManyResult<Registry>> {
        const qb = this.repository.createQueryBuilder('registry');

        qb.groupBy('registry.id');

        return findManyAndCount(qb, query);
    }

    async findOneById(id: string): Promise<Registry | null> {
        return this.repository.findOneBy({ id });
    }

    async findOneWithSecret(id: string): Promise<Registry | null> {
        const qb = this.repository.createQueryBuilder('registry')
            .addSelect(['registry.accountSecret'])
            .where('registry.id = :id', { id });

        return qb.getOne();
    }

    async findOneBy(where: Record<string, any>): Promise<Registry | null> {
        return this.repository.findOneBy(where);
    }

    async findManyBy(where: Record<string, any>): Promise<Registry[]> {
        return this.repository.findBy(where);
    }

    create(data: Partial<Registry>): Registry {
        return this.repository.create(data) as Registry;
    }

    merge(entity: Registry, data: Partial<Registry>): Registry {
        return this.repository.merge(entity as RegistryEntity, data) as Registry;
    }

    async save(entity: Registry, ctx?: EntityPersistContext): Promise<Registry> {
        return this.repository.save(entity as RegistryEntity, ctx);
    }

    async remove(entity: Registry, ctx?: EntityPersistContext): Promise<void> {
        await removeWithDependents(this.dataSource, RegistryEntity, [entity as RegistryEntity], REGISTRY_DEPENDENTS, ctx);
    }

    async validateJoinColumns(data: Partial<Registry>): Promise<void> {
        await validateEntityJoinColumns(data, {
            dataSource: this.dataSource,
            entityTarget: RegistryEntity,
        });
    }
}
