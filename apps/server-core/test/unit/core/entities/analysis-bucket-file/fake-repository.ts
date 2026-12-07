/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { AnalysisBucketFile, AnalysisBucketType } from '@privateaim/core-kit';
import type { IAnalysisBucketFileRepository } from '../../../../../src/core/entities/analysis-bucket-file/types.ts';
import { FakeEntityRepository } from '@privateaim/server-test-kit';

export class FakeAnalysisBucketFileRepository extends FakeEntityRepository<AnalysisBucketFile> implements IAnalysisBucketFileRepository {
    async findRootCodeFile(analysisId: string): Promise<AnalysisBucketFile | null> {
        const all = await this.findManyBy({ analysisId });

        return all.find((f) => f.root) ?? null;
    }

    async findManyByBucketFiles(bucketId: string, bucketFileIds: string[]): Promise<AnalysisBucketFile[]> {
        const all = await this.findManyBy({ bucketId });

        return all.filter((f) => bucketFileIds.includes(f.bucketFileId));
    }

    /** Reads the seeded `analysisBucket` relation, which the database adapter joins. */
    async existsInBucket(analysisId: string, type: `${AnalysisBucketType}`): Promise<boolean> {
        const all = await this.findManyBy({ analysisId });

        return all.some((f) => f.analysisBucket?.type === type);
    }
}
