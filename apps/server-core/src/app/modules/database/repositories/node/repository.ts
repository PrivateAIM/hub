/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { Node } from '@privateaim/core-kit';
import { DomainType } from '@privateaim/core-kit';
import type { IQueryCache } from '@privateaim/server-db-kit';
import { EntityRepositoryAdapter } from '@privateaim/server-db-kit';
import { buildCollectionTag } from '@rapiq/cache';
import { defineQuery } from '@rapiq/core';
import type { EntityRepositoryLockMode } from 'repoly';
import type { EntityManager, Repository } from 'typeorm';
import { 
    AnalysisNodeEntity, 
    NodeComponentEntity, 
    NodeEntity, 
    ProjectNodeEntity, 
} from '../../../../../adapters/database/entities/index.ts';
import type { INodeRepository, NodeClientBinding } from '../../../../../core/index.ts';
import { removeWithDependents } from '../dependents.ts';

/**
 * The rows of a node the database would otherwise remove by `ON DELETE
 * CASCADE` without their subscribers seeing it: project and analysis
 * participations (their DELETED events update realtime clients) and node
 * components. The append-only analysis-node events stay with the cascade.
 */
const NODE_DEPENDENTS = new Set<unknown>([ProjectNodeEntity, AnalysisNodeEntity, NodeComponentEntity]);

export class NodeRepositoryAdapter extends EntityRepositoryAdapter<Node> implements INodeRepository {
    protected cache: IQueryCache;

    constructor(repository: Repository<Node>, cache: IQueryCache) {
        super(repository, {
            alias: 'node',
            target: NodeEntity,
            entity: 'node',
        });

        this.cache = cache;
    }

    async findOneByClientBinding(clientId: string, realmId: string): Promise<NodeClientBinding | null> {
        const where = { clientId, realmId };

        return this.cache.rememberQuery<NodeClientBinding | null>(
            {
                key: `${DomainType.NODE}/clientBinding?${JSON.stringify([clientId, realmId])}`,
                query: defineQuery<Node>({ filters: where }),
                schema: DomainType.NODE,
                // `clientId` narrows to one row (unique); a realm scope would add nothing.
                caseSensitive: ['clientId'],
                // A registry project or registry delete nulls `registryProjectId`
                // in the database, which bumps the node collection alone.
                // Nodes are written rarely, so every node write drops the entry.
                tags: () => [buildCollectionTag(DomainType.NODE)],
            },
            async () => {
                const row = await this.repository.findOne({
                    select: {
                        id: true,
                        clientId: true,
                        realmId: true,
                        registryProjectId: true,
                    },
                    where,
                });

                // the same plain shape a hit has
                return row ? {
                    id: row.id,
                    clientId: row.clientId,
                    realmId: row.realmId,
                    registryProjectId: row.registryProjectId,
                } : null;
            },
            { manager: this.repository.manager },
        );
    }

    async findOneWithExternalName(id: string): Promise<Node | null> {
        const qb = this.repository.createQueryBuilder('node')
            .addSelect(['node.externalName'])
            .where('node.id = :id', { id });

        return qb.getOne();
    }

    protected override withManager(manager: EntityManager, lock: EntityRepositoryLockMode): this {
        const Constructor = this.constructor as new (repository: Repository<Node>, cache: IQueryCache) => this;
        const instance = new Constructor(manager.withRepository(this.repository), this.cache);

        instance.options = { ...this.options, lock };

        return instance;
    }

    /**
     * Remove the node's dependents (`NODE_DEPENDENTS`) through their
     * repositories, then the node, in one transaction. The participation
     * counters of projects and analyses are the entity services' concern.
     */
    override async remove(entity: Node): Promise<void> {
        await this.removeMany([entity]);
    }

    override async removeMany(entities: Node[]): Promise<void> {
        await removeWithDependents(this.repository, entities, NODE_DEPENDENTS);
    }
}
