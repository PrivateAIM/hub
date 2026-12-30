/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { Project } from '@privateaim/core-kit';
import { EntityRepositoryAdapter } from '@privateaim/server-db-kit';
import { defineKeyResolvers } from '@rapiq/core';
import type { EntityManager, Repository } from 'typeorm';
import { ProjectEntity, ProjectNodeEntity } from '../../../../../adapters/database/entities/index.ts';
import { ProjectNodeApprovalKeyResolver } from '../../../../../adapters/database/key-resolvers/index.ts';
import type { IProjectRepository } from '../../../../../core/index.ts';
import { projectSchema, schemaRegistry } from '../../../../../core/index.ts';
import { removeDependents } from '../dependents.ts';

/**
 * The rows of a project the database would otherwise remove by `ON DELETE
 * CASCADE` without their subscribers seeing it: node assignments. Analyses
 * are not walked: the service refuses to remove a project that has any.
 */
const PROJECT_DEPENDENTS = new Set<unknown>([ProjectNodeEntity]);

export class ProjectRepositoryAdapter extends EntityRepositoryAdapter<Project> implements IProjectRepository {
    constructor(repository: Repository<Project>) {
        super(repository, {
            alias: 'project',
            target: ProjectEntity,
            entity: 'project',
            // the schema bounds `findMany` as the decoded queries it serves are
            query: {
                schema: projectSchema.name,
                registry: schemaRegistry,
                keyResolvers: defineKeyResolvers({ [projectSchema.name]: [new ProjectNodeApprovalKeyResolver()] }),
            },
        });
    }

    protected override async beforeRemove(entity: Project, manager: EntityManager): Promise<void> {
        await removeDependents(manager, ProjectEntity, entity, PROJECT_DEPENDENTS);
    }
}
