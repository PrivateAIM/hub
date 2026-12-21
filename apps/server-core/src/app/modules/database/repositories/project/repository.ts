/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { Project } from '@privateaim/core-kit';
import type { IQuery } from '@rapiq/core';
import type { DataSource, Repository } from 'typeorm';
import {
    isEntityUnique,
    validateEntityJoinColumns,
} from 'typeorm-extension';
import { ProjectEntity, ProjectNodeEntity } from '../../../../../adapters/database/entities/index.ts';
import { DatabaseConflictError } from '../../../../../adapters/database/error/index.ts';
import type {
    EntityPersistContext,
    EntityRepositoryFindManyResult,
} from '@privateaim/server-kit';
import type {
    IProjectRepository,
} from '../../../../../core/index.ts';
import { removeWithDependents } from '../dependents.ts';
import { findManyAndCount } from '../query.ts';

/**
 * The rows of a project the database would otherwise remove by `ON DELETE
 * CASCADE` without their subscribers seeing it: node assignments. Analyses
 * are not walked: the service refuses to remove a project that has any.
 */
const PROJECT_DEPENDENTS = new Set<unknown>([ProjectNodeEntity]);

export class ProjectRepositoryAdapter implements IProjectRepository {
    protected dataSource: DataSource;

    protected repository: Repository<ProjectEntity>;

    constructor(dataSource: DataSource) {
        this.dataSource = dataSource;
        this.repository = dataSource.getRepository(ProjectEntity);
    }

    async findMany(query: IQuery): Promise<EntityRepositoryFindManyResult<Project>> {
        const qb = this.repository.createQueryBuilder('project');

        qb.groupBy('project.id');

        return findManyAndCount(qb, query);
    }

    async findOneById(id: string): Promise<Project | null> {
        return this.repository.findOneBy({ id });
    }

    async findOneBy(where: Record<string, any>): Promise<Project | null> {
        return this.repository.findOneBy(where);
    }

    async findManyBy(where: Record<string, any>): Promise<Project[]> {
        return this.repository.findBy(where);
    }

    create(data: Partial<Project>): Project {
        return this.repository.create(data) as Project;
    }

    merge(entity: Project, data: Partial<Project>): Project {
        return this.repository.merge(entity as ProjectEntity, data) as Project;
    }

    async save(entity: Project, ctx?: EntityPersistContext): Promise<Project> {
        return this.repository.save(entity as ProjectEntity, ctx);
    }

    async saveMany(entities: Project[], ctx?: EntityPersistContext): Promise<Project[]> {
        return this.repository.save(entities as ProjectEntity[], ctx);
    }

    async remove(entity: Project, ctx?: EntityPersistContext): Promise<void> {
        await removeWithDependents(this.dataSource, ProjectEntity, [entity as ProjectEntity], PROJECT_DEPENDENTS, ctx);
    }

    async removeMany(entities: Project[], ctx?: EntityPersistContext): Promise<void> {
        await removeWithDependents(this.dataSource, ProjectEntity, entities as ProjectEntity[], PROJECT_DEPENDENTS, ctx);
    }

    async validateJoinColumns(data: Partial<Project>): Promise<void> {
        await validateEntityJoinColumns(data, {
            dataSource: this.dataSource,
            entityTarget: ProjectEntity,
        });
    }

    async checkUniqueness(data: Partial<Project>, existing?: Project): Promise<void> {
        const isUnique = await isEntityUnique({
            entity: data,
            entityTarget: ProjectEntity,
            entityExisting: existing,
            dataSource: this.dataSource,
        });

        if (!isUnique) {
            throw new DatabaseConflictError();
        }
    }
}
