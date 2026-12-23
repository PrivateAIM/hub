/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { AnalysisNode } from '@privateaim/core-kit';
import { EntityRepositoryAdapter } from '@privateaim/server-db-kit';
import type { Repository } from 'typeorm';
import { AnalysisNodeEntity } from '../../../../../adapters/database/entities/index.ts';
import type { AnalysisNodeActivity, AnalysisParticipationWhere, IAnalysisNodeRepository } from '../../../../../core/index.ts';

/** A sqlite text carries no zone; the connection is UTC-pinned. */
function toUtcDate(value: Date | string): Date {
    if (value instanceof Date) {
        return value;
    }

    return new Date(/(Z|[+-]\d{2}:?\d{2})$/.test(value) ? value : `${value.replace(' ', 'T')}Z`);
}

export class AnalysisNodeRepositoryAdapter extends EntityRepositoryAdapter<AnalysisNode> implements IAnalysisNodeRepository {
    constructor(repository: Repository<AnalysisNode>) {
        super(repository, {
            alias: 'analysisNode',
            target: AnalysisNodeEntity,
            entity: 'analysis node',
        });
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
}
