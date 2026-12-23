/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { RegistryProject } from '@privateaim/core-kit';
import type { ActorContext } from '@privateaim/server-kit';
import type { EntityRepositoryFindManyResult, IEntityRepository } from 'repoly';

export interface IRegistryProjectRepository extends IEntityRepository<RegistryProject> {
    findOneWithSecret(id: string): Promise<RegistryProject | null>;
    /**
     * Remove all entities in one transaction: all or nothing.
     */
    removeMany(entities: RegistryProject[]): Promise<void>;
}

export interface IRegistryProjectService {
    getMany(query: Record<string, any>, actor: ActorContext): Promise<EntityRepositoryFindManyResult<RegistryProject>>;
    getOne(id: string, actor: ActorContext, query?: Record<string, any>): Promise<RegistryProject>;
    create(data: Partial<RegistryProject>, actor: ActorContext): Promise<RegistryProject>;
    update(id: string, data: Partial<RegistryProject>, actor: ActorContext): Promise<RegistryProject>;
    delete(id: string, actor: ActorContext): Promise<RegistryProject>;
}
