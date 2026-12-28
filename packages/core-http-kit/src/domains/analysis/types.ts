/*
 * Copyright (c) 2024-2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type {
    Analysis,
    AnalysisCommand,
    AnalysisEvent,
    AnalysisStorageToken,
    AnalysisStorageTokenCreatePayload,
} from '@privateaim/core-kit';
import type { EntityQueryInput } from '../../utils';
import type {
    APIRequestOptions,
    EntityCollectionResponse,
    EntityRecordResponse,
    IEntityAPI,
} from '../types';
import type { IEntityStatsAPI } from '../stats';

export type AnalysisCreatePayload =    & Pick<Analysis, 'projectId'> &
    Partial<Pick<Analysis, 'name' | 'displayName' | 'description' | 'masterImageId' | 'registryId' | 'imageCommandArguments'>>;

export type AnalysisUpdatePayload = Partial<AnalysisCreatePayload>;

/**
 * What `getStats` groups by, besides the bucket of `createdAt`.
 */
export type AnalysisStatsGroups = Pick<Analysis, 'buildStatus' | 'distributionStatus' | 'executionStatus' | 'configurationLocked'>;

export interface IAnalysisAPI extends
    IEntityAPI<Analysis, AnalysisCreatePayload, AnalysisUpdatePayload>,
    IEntityStatsAPI<Analysis, AnalysisStatsGroups> {
    getResultDownloadPath(id: Analysis['id']) : string;
    getFilesDownloadPath(id: Analysis['id']) : string;

    runCommand(
        id: Analysis['id'],
        command: `${AnalysisCommand}`,
        data?: Record<string, any>,
        options?: APIRequestOptions,
    ) : Promise<EntityRecordResponse<Analysis>>;

    /**
     * The events of the analysis, its nodes, buckets and bucket files, reduced
     * for its participants (`GET /analyses/:id/events`): paged and sorted by
     * `createdAt`, newest first by default. A page may come back short,
     * since events of bucket files the caller cannot read are left out.
     */
    getEvents(
        id: Analysis['id'],
        record?: EntityQueryInput<AnalysisEvent>,
        options?: APIRequestOptions,
    ) : Promise<EntityCollectionResponse<AnalysisEvent>>;

    /**
     * Mint a storage capability token for buckets of this analysis. Credential
     * endpoint: the body is flat, without the `{ data, meta }` envelope.
     */
    createStorageToken(
        id: Analysis['id'],
        data: AnalysisStorageTokenCreatePayload,
        options?: APIRequestOptions,
    ) : Promise<AnalysisStorageToken>;

    /**
     * `responseType: 'stream'` hands back the raw response body. Declared as
     * `ReadableStream` to match the same operation in `@privateaim/storage-kit`
     * (`IBucketAPI.stream` / `IBucketFileAPI.stream`) — the established
     * convention for a stream verb in this monorepo. The call sends
     * `timeout: 0` unless `options.timeout` is set: the deadline would keep
     * running while the caller reads the body.
     */
    streamFiles(id: Analysis['id'], options?: APIRequestOptions) : Promise<ReadableStream<any>>;
    downloadResult(id: Analysis['id'], options?: APIRequestOptions) : Promise<ReadableStream<any>>;
}
