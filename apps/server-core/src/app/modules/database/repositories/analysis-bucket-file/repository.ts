/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { AnalysisBucketFile } from '@privateaim/core-kit';
import { AnalysisBucketType } from '@privateaim/core-kit';
import { EntityRepositoryAdapter } from '@privateaim/server-db-kit';
import type { Repository } from 'typeorm';
import { In } from 'typeorm';
import { AnalysisBucketFileEntity } from '../../../../../adapters/database/entities/index.ts';
import type { IAnalysisBucketFileRepository } from '../../../../../core/index.ts';

export class AnalysisBucketFileRepositoryAdapter extends EntityRepositoryAdapter<AnalysisBucketFile> implements IAnalysisBucketFileRepository {
    constructor(repository: Repository<AnalysisBucketFile>) {
        super(repository, {
            alias: 'analysisBucketFile',
            target: AnalysisBucketFileEntity,
            entity: 'analysis bucket file',
        });
    }

    async findRootCodeFile(analysisId: string): Promise<AnalysisBucketFile | null> {
        return this.repository.findOne({
            where: {
                analysisId,
                root: true,
                analysisBucket: { type: AnalysisBucketType.CODE },
            },
            relations: { analysisBucket: true },
        });
    }

    async findManyByBucketFiles(bucketId: string, bucketFileIds: string[]): Promise<AnalysisBucketFile[]> {
        return this.repository.findBy({
            bucketId,
            bucketFileId: In(bucketFileIds),
        });
    }

    async existsInBucket(analysisId: string, type: `${AnalysisBucketType}`): Promise<boolean> {
        return this.repository.createQueryBuilder('analysisBucketFile')
            .innerJoin('analysisBucketFile.analysisBucket', 'analysisBucket')
            .where('analysisBucketFile.analysisId = :analysisId', { analysisId })
            .andWhere('analysisBucket.type = :type', { type })
            .getExists();
    }
}
