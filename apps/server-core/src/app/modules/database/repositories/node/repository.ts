/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { Node } from '@privateaim/core-kit';
import { DomainType } from '@privateaim/core-kit';
import type { IQueryCache } from '@privateaim/server-db-kit';
import { buildCollectionTag } from '@rapiq/cache';
import type { DataSource, EntityManager, Repository } from 'typeorm';
import {
    removeEntityDependents,
    validateEntityJoinColumns,
} from 'typeorm-extension';
import type { IQuery } from '@rapiq/core';
import { defineQuery } from '@rapiq/core';
import {
    AnalysisNodeEntity,
    NodeComponentEntity,
    NodeEntity,
    ProjectNodeEntity,
} from '../../../../../adapters/database/entities/index.ts';
import type {
    EntityPersistContext,
    EntityRepositoryFindManyResult,
} from '@privateaim/server-kit';
import type {
    INodeRepository,
    NodeClientBinding,
} from '../../../../../core/index.ts';
import { REMOVE_MANY_CHUNK_SIZE } from '../constants.ts';
import { applyQuery } from '../query.ts';

/**
 * The rows of a node the database would otherwise remove by `ON DELETE
 * CASCADE` without their subscribers seeing it: project and analysis
 * participations (their DELETED events update realtime clients) and node
 * components. The append-only analysis-node events stay with the cascade.
 */
const NODE_DEPENDENTS = new Set<unknown>([ProjectNodeEntity, AnalysisNodeEntity, NodeComponentEntity]);

export class NodeRepositoryAdapter implements INodeRepository {
    protected dataSource: DataSource;

    protected repository: Repository<NodeEntity>;

    protected cache: IQueryCache;

    constructor(dataSource: DataSource, cache: IQueryCache) {
        this.dataSource = dataSource;
        this.repository = dataSource.getRepository(NodeEntity);
        this.cache = cache;
    }

    async findMany(query: IQuery): Promise<EntityRepositoryFindManyResult<Node>> {
        const qb = this.repository.createQueryBuilder('node');

        qb.groupBy('node.id');

        const { pagination } = applyQuery(qb, query);

        const [entities, total] = await qb.getManyAndCount();

        return {
            data: entities,
            meta: {
                total,
                ...pagination,
            },
        };
    }

    async findOneById(id: string): Promise<Node | null> {
        return this.repository.findOneBy({ id });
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

    async findOneBy(where: Record<string, any>): Promise<Node | null> {
        return this.repository.findOneBy(where);
    }

    async findManyBy(where: Record<string, any>): Promise<Node[]> {
        return this.repository.findBy(where);
    }

    create(data: Partial<Node>): Node {
        return this.repository.create(data) as Node;
    }

    merge(entity: Node, data: Partial<Node>): Node {
        return this.repository.merge(entity as NodeEntity, data) as Node;
    }

    async save(entity: Node, ctx?: EntityPersistContext): Promise<Node> {
        return this.repository.save(entity as NodeEntity, ctx);
    }

    /**
     * Remove the node's dependents (`NODE_DEPENDENTS`) through their
     * repositories, then the node, in one transaction. The participation
     * counters of projects and analyses are the entity services' concern.
     */
    async remove(entity: Node, ctx?: EntityPersistContext): Promise<void> {
        await this.removeWithDependents([entity as NodeEntity], ctx);
    }

    async removeMany(entities: Node[], ctx?: EntityPersistContext): Promise<void> {
        await this.removeWithDependents(entities as NodeEntity[], ctx);
    }

    protected async removeWithDependents(entities: NodeEntity[], ctx?: EntityPersistContext): Promise<void> {
        await this.dataSource.transaction(async (manager: EntityManager) => {
            // the dependents' events carry the audit data of the node removal
            if (ctx?.data && manager.queryRunner) {
                manager.queryRunner.data = ctx.data;
            }

            for (const entity of entities) {
                await removeEntityDependents(manager, NodeEntity, entity, {
                    transaction: 'caller',
                    chunkSize: REMOVE_MANY_CHUNK_SIZE,
                    filter: (metadata) => NODE_DEPENDENTS.has(metadata.target),
                });
            }

            await manager.getRepository(NodeEntity).remove(entities, { ...ctx, chunk: REMOVE_MANY_CHUNK_SIZE });
        });
    }

    async validateJoinColumns(data: Partial<Node>): Promise<void> {
        await validateEntityJoinColumns(data, {
            dataSource: this.dataSource,
            entityTarget: NodeEntity,
        });
    }
}
