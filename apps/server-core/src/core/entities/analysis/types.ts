/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { Analysis, AnalysisCommand } from '@privateaim/core-kit';
import type { ActorContext, IStatsRepository, StatsServiceContext } from '@privateaim/server-kit';
import type { EntityRepositoryFindManyResult, IEntityRepository } from 'repoly';
import type { IAnalysisReachService } from '../../services/analysis-reach/types.ts';

/**
 * The columns an analysis' client is bound by. A plain object, possibly a
 * cache hit: never an entity to save, merge or remove.
 */
export type AnalysisClientBinding = Pick<Analysis, 'id' | 'clientId' | 'realmId'>;

export interface IAnalysisRepository extends IEntityRepository<Analysis>, IStatsRepository {
    /**
     * The analysis bound to the client in the client's own realm, read
     * through the read cache.
     */
    findOneByClientBinding(clientId: string, realmId: string): Promise<AnalysisClientBinding | null>;
    findOneWithProject(id: string): Promise<Analysis | null>;
    countByProject(projectId: string): Promise<number>;
    /**
     * Read the row under a write lock, let `fn` check and mutate it, and save
     * it when `fn` returns true — atomically across replicas. Resolves the
     * saved row, or null when it is missing or `fn` returned false; a throw
     * in `fn` rolls back.
     */
    updateLocked(id: string, fn: (entity: Analysis) => boolean): Promise<Analysis | null>;
    /**
     * Analyses whose build or distribution is STARTING/STARTED and whose row
     * was last written before `updatedBefore`.
     */
    findManyInProgressUpdatedBefore(updatedBefore: Date): Promise<Analysis[]>;
}

export interface IAnalysisMetadataRecalculator {
    recalc(analysisId: string): Promise<Analysis>;
    recalcDebounced(analysisId: string): Promise<void>;
}

export interface IAnalysisService {
    getMany(query: Record<string, any>, actor: ActorContext): Promise<EntityRepositoryFindManyResult<Analysis>>;
    getOne(id: string, actor: ActorContext, query?: Record<string, any>): Promise<Analysis>;
    create(data: Partial<Analysis>, actor: ActorContext): Promise<Analysis>;
    update(id: string, data: Partial<Analysis>, actor: ActorContext): Promise<Analysis>;
    delete(id: string, actor: ActorContext): Promise<Analysis>;
    executeCommand(id: string, command: `${AnalysisCommand}`, actor: ActorContext): Promise<Analysis>;
}

export type AnalysisStatsServiceContext = StatsServiceContext & {
    reach: IAnalysisReachService,
};
