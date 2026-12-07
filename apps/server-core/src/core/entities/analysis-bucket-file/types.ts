/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type {
    Analysis,
    AnalysisBucket,
    AnalysisBucketFile,
    AnalysisBucketType,
} from '@privateaim/core-kit';
import type {
    ActorContext,
    EntityPersistContext,
    EntityRepositoryFindManyResult,
    IEntityRepository,
} from '@privateaim/server-kit';
import type { BucketFile } from '@privateaim/storage-kit';

/**
 * Outcome of registering a file uploaded directly to storage:
 * `entity` when registered, `rejection` (a reason) when refused.
 */
export type AnalysisBucketUploadResult = {
    bucket: AnalysisBucket;
    entity?: AnalysisBucketFile;
    rejection?: string;
};

export type AnalysisBucketUploadRemoval = {
    entity: AnalysisBucketFile;
    /**
     * A code file of a locked analysis was removed.
     */
    frozen: boolean;
};

export interface IAnalysisBucketFileRepository extends IEntityRepository<AnalysisBucketFile> {
    findRootCodeFile(analysisId: string): Promise<AnalysisBucketFile | null>;
    /**
     * The files of a bucket (storage bucket id) that mirror the given
     * storage bucket-file ids.
     */
    findManyByBucketFiles(bucketId: string, bucketFileIds: string[]): Promise<AnalysisBucketFile[]>;
    /**
     * Whether the mirror holds a file of the analysis' bucket of the given type.
     */
    existsInBucket(analysisId: string, type: `${AnalysisBucketType}`): Promise<boolean>;
    /**
     * Save all entities in one transaction: all or nothing.
     */
    saveMany(entities: AnalysisBucketFile[], ctx?: EntityPersistContext): Promise<AnalysisBucketFile[]>;
    /**
     * Remove all entities in one transaction: all or nothing.
     */
    removeMany(entities: AnalysisBucketFile[], ctx?: EntityPersistContext): Promise<void>;
}

export interface IAnalysisFileMetadataRecalculator {
    recalc(analysisId: string): Promise<Analysis>;
    recalcDebounced(analysisId: string): Promise<void>;
}

export interface IAnalysisBucketFileService {
    getMany(query: Record<string, any>, actor: ActorContext): Promise<EntityRepositoryFindManyResult<AnalysisBucketFile>>;
    getOne(id: string, actor: ActorContext, query?: Record<string, any>): Promise<AnalysisBucketFile>;
    create(data: Partial<AnalysisBucketFile>, actor: ActorContext): Promise<AnalysisBucketFile>;
    update(id: string, data: Partial<AnalysisBucketFile>, actor: ActorContext): Promise<AnalysisBucketFile>;
    delete(id: string, actor: ActorContext): Promise<AnalysisBucketFile>;
    registerUpload(file: BucketFile): Promise<AnalysisBucketUploadResult | null>;
    unregisterUpload(bucketId: string, bucketFileId: string): Promise<AnalysisBucketUploadRemoval | null>;
}
