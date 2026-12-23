/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { Project } from '@privateaim/core-kit';
import { EntityRepositoryAdapter } from '@privateaim/server-db-kit';
import type { Repository } from 'typeorm';
import { ProjectEntity, ProjectNodeEntity } from '../../../../../adapters/database/entities/index.ts';
import type { IProjectRepository } from '../../../../../core/index.ts';
import { removeWithDependents } from '../dependents.ts';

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
        });
    }

    override async remove(entity: Project): Promise<void> {
        await this.removeMany([entity]);
    }

    override async removeMany(entities: Project[]): Promise<void> {
        await removeWithDependents(this.repository, entities, PROJECT_DEPENDENTS);
    }
}
