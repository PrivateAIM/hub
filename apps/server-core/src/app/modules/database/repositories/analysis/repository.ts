/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { Analysis } from '@privateaim/core-kit';
import { DomainType } from '@privateaim/core-kit';
import { ProcessStatus } from '@privateaim/kit';
import type { IQueryCache } from '@privateaim/server-db-kit';
import { EntityRepositoryAdapter } from '@privateaim/server-db-kit';
import { defineQuery } from '@rapiq/core';
import type { EntityRepositoryLockMode } from 'repoly';
import type { EntityManager, Repository } from 'typeorm';
import { In, Raw } from 'typeorm';
import { 
    AnalysisBucketEntity, 
    AnalysisBucketFileEntity, 
    AnalysisEntity, 
    AnalysisNodeEntity, 
} from '../../../../../adapters/database/entities/index.ts';
import type { AnalysisClientBinding, IAnalysisRepository } from '../../../../../core/index.ts';
import { removeWithDependents } from '../dependents.ts';

/**
 * The rows of an analysis the database would otherwise remove by `ON DELETE
 * CASCADE` without their subscribers seeing it: node participations,
 * buckets and bucket files. Their storage is removed by the analysis service
 * before the analysis.
 */
const ANALYSIS_DEPENDENTS = new Set<unknown>([AnalysisNodeEntity, AnalysisBucketEntity, AnalysisBucketFileEntity]);

export class AnalysisRepositoryAdapter extends EntityRepositoryAdapter<Analysis> implements IAnalysisRepository {
    protected cache: IQueryCache;

    constructor(repository: Repository<Analysis>, cache: IQueryCache) {
        super(repository, {
            alias: 'analysis',
            target: AnalysisEntity,
            entity: 'analysis',
        });

        this.cache = cache;
    }

    async findOneByClientBinding(clientId: string, realmId: string): Promise<AnalysisClientBinding | null> {
        const where = { clientId, realmId };

        return this.cache.rememberQuery<AnalysisClientBinding | null>(
            {
                key: `${DomainType.ANALYSIS}/clientBinding?${JSON.stringify([clientId, realmId])}`,
                query: defineQuery<Analysis>({ filters: where }),
                schema: DomainType.ANALYSIS,
                // Scoped on `clientId` alone: a realm scope would drop the entry
                // on every analysis write in the realm. The row's own writes
                // still drop it through its record tag.
                caseSensitive: ['clientId'],
            },
            async () => {
                const row = await this.repository.findOne({
                    select: {
                        id: true,
                        clientId: true,
                        realmId: true,
                    },
                    where,
                });

                // the same plain shape a hit has
                return row ? {
                    id: row.id,
                    clientId: row.clientId,
                    realmId: row.realmId,
                } : null;
            },
            { manager: this.repository.manager },
        );
    }

    async findOneWithProject(id: string): Promise<Analysis | null> {
        return this.repository.findOne({ where: { id }, relations: { project: true } });
    }

    async countByProject(projectId: string): Promise<number> {
        return this.repository.countBy({ projectId });
    }

    async findManyInProgressUpdatedBefore(updatedBefore: Date): Promise<Analysis[]> {
        const inProgress = In([ProcessStatus.STARTING, ProcessStatus.STARTED]);
        // Raw, not LessThan: `updatedAt` is typed as an ISO string, but the
        // bind must stay a Date — MySQL truncates an ISO string's trailing
        // `Z` when casting it to a datetime (timestamp-filter trap).
        const updatedAt = Raw((alias) => `${alias} < :updatedBefore`, { updatedBefore });

        // ponytail: unbounded — only rows stuck past the stale threshold match,
        // a handful at most. Page it if that ever stops being true.
        return this.repository.find({
            where: [
                { buildStatus: inProgress, updatedAt },
                { distributionStatus: inProgress, updatedAt },
            ],
        });
    }

    protected override withManager(manager: EntityManager, lock: EntityRepositoryLockMode): this {
        const Constructor = this.constructor as new (repository: Repository<Analysis>, cache: IQueryCache) => this;
        const instance = new Constructor(manager.withRepository(this.repository), this.cache);

        instance.options = { ...this.options, lock };

        return instance;
    }

    override async remove(entity: Analysis): Promise<void> {
        await this.removeMany([entity]);
    }

    override async removeMany(entities: Analysis[]): Promise<void> {
        await removeWithDependents(this.repository, entities, ANALYSIS_DEPENDENTS);
    }
}
