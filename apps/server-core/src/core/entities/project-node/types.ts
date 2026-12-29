/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { ProjectNode } from '@privateaim/core-kit';
import type { ActorContext, IStatsRepository } from '@privateaim/server-kit';
import type { EntityRepositoryFindManyResult, IEntityRepository } from 'repoly';

export interface IProjectNodeRepository extends IEntityRepository<ProjectNode>, IStatsRepository {
    findManyWithNodeByProject(projectId: string): Promise<ProjectNode[]>;
    countByProject(projectId: string): Promise<number>;
}

export interface IProjectNodeService {
    getMany(query: Record<string, any>, actor: ActorContext): Promise<EntityRepositoryFindManyResult<ProjectNode>>;
    getOne(id: string, actor: ActorContext, query?: Record<string, any>): Promise<ProjectNode>;
    create(data: Partial<ProjectNode>, actor: ActorContext): Promise<ProjectNode>;
    update(id: string, data: Partial<ProjectNode>, actor: ActorContext): Promise<ProjectNode>;
    delete(id: string, actor: ActorContext): Promise<ProjectNode>;
}
