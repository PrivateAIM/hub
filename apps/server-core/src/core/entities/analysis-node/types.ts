/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { Analysis, AnalysisNode, AnalysisNodeApprovalStatus } from '@privateaim/core-kit';
import type { ActorContext, IStatsRepository } from '@privateaim/server-kit';
import type { EntityRepositoryFindManyResult, IEntityRepository } from 'repoly';

/** A node, or every node of a realm — optionally only where its approval is given. */
export type AnalysisParticipationWhere = ({ nodeId: string } | { nodeRealmId: string }) & {
    approvalStatus?: AnalysisNodeApprovalStatus;
};

/** The newest analysis-node write of an analysis. */
export type AnalysisNodeActivity = { analysisId: string; lastUpdatedAt: Date };

export interface IAnalysisNodeRepository extends IEntityRepository<AnalysisNode>, IStatsRepository {
    findManyWithNodeByAnalysis(analysisId: string): Promise<AnalysisNode[]>;
    /** The analyses a node, or any node of a realm, takes part in. */
    findAnalysisIds(where: AnalysisParticipationWhere): Promise<string[]>;
    /** Analyses with at least one analysis-node whose newest `updatedAt` is older than `before`. */
    findStaleAnalyses(before: Date): Promise<AnalysisNodeActivity[]>;
}

export interface IAnalysisNodeMetadataRecalculator {
    recalc(analysisId: string): Promise<Analysis>;
    recalcDebounced(analysisId: string): Promise<void>;
}

export interface IAnalysisNodeService {
    getMany(query: Record<string, any>, actor: ActorContext): Promise<EntityRepositoryFindManyResult<AnalysisNode>>;
    getOne(id: string, actor: ActorContext, query?: Record<string, any>): Promise<AnalysisNode>;
    create(data: Partial<AnalysisNode>, actor: ActorContext): Promise<AnalysisNode>;
    update(id: string, data: Partial<AnalysisNode>, actor: ActorContext): Promise<AnalysisNode>;
    delete(id: string, actor: ActorContext): Promise<AnalysisNode>;
}
