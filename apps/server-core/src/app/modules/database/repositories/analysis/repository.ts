/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { Analysis } from '@privateaim/core-kit';
import { DomainType } from '@privateaim/core-kit';
import { ProcessStatus } from '@privateaim/kit';
import type { IQueryCache } from '@privateaim/server-db-kit';
import type { DataSource, Repository } from 'typeorm';
import { In, Raw } from 'typeorm';
import {
    validateEntityJoinColumns,
} from 'typeorm-extension';
import type { IQuery } from '@rapiq/core';
import { defineQuery } from '@rapiq/core';
import {
    AnalysisBucketEntity,
    AnalysisBucketFileEntity,
    AnalysisEntity,
    AnalysisNodeEntity,
} from '../../../../../adapters/database/entities/index.ts';
import { updateLockedEntity } from '../../../../../adapters/database/locked-update.ts';
import type {
    EntityPersistContext,
    EntityRepositoryFindManyResult,
} from '@privateaim/server-kit';
import type {
    AnalysisClientBinding,
    IAnalysisRepository,
} from '../../../../../core/index.ts';
import { removeWithDependents } from '../dependents.ts';
import { findManyAndCount } from '../query.ts';

/**
 * The rows of an analysis the database would otherwise remove by `ON DELETE
 * CASCADE` without their subscribers seeing it: node participations,
 * buckets and bucket files. Their storage is removed by the analysis service
 * before the analysis.
 */
const ANALYSIS_DEPENDENTS = new Set<unknown>([AnalysisNodeEntity, AnalysisBucketEntity, AnalysisBucketFileEntity]);

export class AnalysisRepositoryAdapter implements IAnalysisRepository {
    protected dataSource: DataSource;

    protected repository: Repository<AnalysisEntity>;

    protected cache: IQueryCache;

    constructor(dataSource: DataSource, cache: IQueryCache) {
        this.dataSource = dataSource;
        this.repository = dataSource.getRepository(AnalysisEntity);
        this.cache = cache;
    }

    async findMany(query: IQuery): Promise<EntityRepositoryFindManyResult<Analysis>> {
        const qb = this.repository.createQueryBuilder('analysis');

        qb.groupBy('analysis.id');

        return findManyAndCount(qb, query);
    }

    async findOneById(id: string): Promise<Analysis | null> {
        return this.repository.findOneBy({ id });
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

    async findOneBy(where: Record<string, any>): Promise<Analysis | null> {
        return this.repository.findOneBy(where);
    }

    async findManyBy(where: Record<string, any>): Promise<Analysis[]> {
        return this.repository.findBy(where);
    }

    create(data: Partial<Analysis>): Analysis {
        return this.repository.create(data) as Analysis;
    }

    merge(entity: Analysis, data: Partial<Analysis>): Analysis {
        return this.repository.merge(entity as AnalysisEntity, data) as Analysis;
    }

    async save(entity: Analysis, ctx?: EntityPersistContext): Promise<Analysis> {
        return this.repository.save(entity as AnalysisEntity, ctx);
    }

    async updateLocked(id: string, fn: (entity: Analysis) => boolean, ctx?: EntityPersistContext): Promise<Analysis | null> {
        return updateLockedEntity(this.dataSource, AnalysisEntity, { id }, fn, ctx);
    }

    async remove(entity: Analysis, ctx?: EntityPersistContext): Promise<void> {
        await removeWithDependents(this.dataSource, AnalysisEntity, [entity as AnalysisEntity], ANALYSIS_DEPENDENTS, ctx);
    }

    async removeMany(entities: Analysis[], ctx?: EntityPersistContext): Promise<void> {
        await removeWithDependents(this.dataSource, AnalysisEntity, entities as AnalysisEntity[], ANALYSIS_DEPENDENTS, ctx);
    }

    async validateJoinColumns(data: Partial<Analysis>): Promise<void> {
        await validateEntityJoinColumns(data, {
            dataSource: this.dataSource,
            entityTarget: AnalysisEntity,
        });
    }
}
