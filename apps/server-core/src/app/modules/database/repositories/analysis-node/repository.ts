/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { IQuery } from '@rapiq/core';
import type { AnalysisNode } from '@privateaim/core-kit';
import type { DataSource, Repository } from 'typeorm';
import { validateEntityJoinColumns } from 'typeorm-extension';
import { AnalysisNodeEntity } from '../../../../../adapters/database/entities/analysis-node.ts';
import type {
    EntityPersistContext,
    EntityRepositoryFindManyResult,
} from '@privateaim/server-kit';
import type { AnalysisNodeActivity, AnalysisParticipationWhere, IAnalysisNodeRepository } from '../../../../../core/entities/analysis-node/types.ts';
import { applyQuery } from '../query.ts';

/** A sqlite text carries no zone; the connection is UTC-pinned. */
function toUtcDate(value: Date | string): Date {
    if (value instanceof Date) {
        return value;
    }

    return new Date(/(Z|[+-]\d{2}:?\d{2})$/.test(value) ? value : `${value.replace(' ', 'T')}Z`);
}

export class AnalysisNodeRepositoryAdapter implements IAnalysisNodeRepository {
    protected dataSource: DataSource;

    protected repository: Repository<AnalysisNodeEntity>;

    constructor(dataSource: DataSource) {
        this.dataSource = dataSource;
        this.repository = dataSource.getRepository(AnalysisNodeEntity);
    }

    async findMany(query: IQuery): Promise<EntityRepositoryFindManyResult<AnalysisNode>> {
        const qb = this.repository.createQueryBuilder('analysisNode');

        qb.groupBy('analysisNode.id');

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

    async findOneById(id: string): Promise<AnalysisNode | null> {
        return this.repository.findOneBy({ id });
    }

    async findOneBy(where: Record<string, any>): Promise<AnalysisNode | null> {
        return this.repository.findOneBy(where);
    }

    async findManyBy(where: Record<string, any>): Promise<AnalysisNode[]> {
        return this.repository.findBy(where);
    }

    async findManyWithNodeByAnalysis(analysisId: string): Promise<AnalysisNode[]> {
        return this.repository.find({
            where: { analysisId },
            relations: { node: true },
        });
    }

    /**
     * Served by the `(node_realm_id, analysis_id)` index and the
     * `(node_id, analysis_id)` unique constraint. Several nodes of one realm can
     * take part in the same analysis, hence the de-duplication.
     */
    async findAnalysisIds(where: AnalysisParticipationWhere): Promise<string[]> {
        const rows = await this.repository.find({
            where,
            select: { analysisId: true },
        });

        return [...new Set(rows.map((row) => row.analysisId))];
    }

    /**
     * Full scan of `analysis_nodes` grouped by analysis; meant for a daily job,
     * so it needs no index.
     */
    async findStaleAnalyses(before: Date): Promise<AnalysisNodeActivity[]> {
        const rows = await this.repository
            .createQueryBuilder('analysisNode')
            .select('analysisNode.analysisId', 'analysisId')
            .addSelect('MAX(analysisNode.updatedAt)', 'lastUpdatedAt')
            .groupBy('analysisNode.analysisId')
            .having('MAX(analysisNode.updatedAt) < :before', { before })
            .getRawMany<{ analysisId: string; lastUpdatedAt: Date | string }>();

        return rows.map((row) => ({
            analysisId: row.analysisId,
            lastUpdatedAt: toUtcDate(row.lastUpdatedAt),
        }));
    }

    create(data: Partial<AnalysisNode>): AnalysisNode {
        return this.repository.create(data) as AnalysisNode;
    }

    merge(entity: AnalysisNode, data: Partial<AnalysisNode>): AnalysisNode {
        return this.repository.merge(entity as AnalysisNodeEntity, data) as AnalysisNode;
    }

    async save(entity: AnalysisNode, ctx?: EntityPersistContext): Promise<AnalysisNode> {
        return this.repository.save(entity as AnalysisNodeEntity, ctx);
    }

    async remove(entity: AnalysisNode, ctx?: EntityPersistContext): Promise<void> {
        await this.repository.remove(entity as AnalysisNodeEntity, ctx);
    }

    async validateJoinColumns(data: Partial<AnalysisNode>): Promise<void> {
        await validateEntityJoinColumns(data, {
            dataSource: this.dataSource,
            entityTarget: AnalysisNodeEntity,
        });
    }
}
