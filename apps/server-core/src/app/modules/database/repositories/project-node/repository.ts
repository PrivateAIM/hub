/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { ProjectNode } from '@privateaim/core-kit';
import { EntityRepositoryAdapter } from '@privateaim/server-db-kit';
import type { Repository } from 'typeorm';
import { ProjectNodeEntity } from '../../../../../adapters/database/entities/index.ts';
import type { IProjectNodeRepository } from '../../../../../core/index.ts';

export class ProjectNodeRepositoryAdapter extends EntityRepositoryAdapter<ProjectNode> implements IProjectNodeRepository {
    constructor(repository: Repository<ProjectNode>) {
        super(repository, {
            alias: 'projectNode',
            target: ProjectNodeEntity,
            entity: 'project node',
        });
    }

    async findManyWithNodeByProject(projectId: string): Promise<ProjectNode[]> {
        return this.repository.find({
            where: { projectId },
            relations: { node: true },
        });
    }

    async countByProject(projectId: string): Promise<number> {
        return this.repository.countBy({ projectId });
    }
}
