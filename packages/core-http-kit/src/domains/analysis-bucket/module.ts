/*
 * Copyright (c) 2021-2024.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { EntityQueryInput } from '../../utils';
import { buildQueryString } from '../../utils';
import type { AnalysisBucket } from '@privateaim/core-kit';
import { BaseAPI } from 'hapic';
import type { APIRequestOptions, EntityCollectionResponse, EntityRecordResponse } from '../types';
import { buildRequestConfig, encodePathSegment } from '@authup/core-http-kit';
import type { AnalysisBucketCreatePayload, IAnalysisBucketAPI } from './types';

export class AnalysisBucketAPI extends BaseAPI implements IAnalysisBucketAPI {
    async getMany(
        record?: EntityQueryInput<AnalysisBucket>,
        options?: APIRequestOptions,
    ): Promise<EntityCollectionResponse<AnalysisBucket>> {
        const response = await this.call({
            method: 'GET',
            url: `analysis-buckets${buildQueryString(record)}`,
            ...buildRequestConfig(options),
        });

        return response.data;
    }

    async getOne(
        id: AnalysisBucket['id'],
        record?: EntityQueryInput<AnalysisBucket>,
        options?: APIRequestOptions,
    ): Promise<EntityRecordResponse<AnalysisBucket>> {
        const response = await this.call({
            method: 'GET',
            url: `analysis-buckets/${encodePathSegment(id)}${buildQueryString(record)}`,
            ...buildRequestConfig(options),
        });

        return response.data;
    }

    async create(
        data: AnalysisBucketCreatePayload,
        options?: APIRequestOptions,
    ): Promise<EntityRecordResponse<AnalysisBucket>> {
        const { data: response } = await this.call({
            method: 'POST',
            url: 'analysis-buckets',
            body: data,
            ...buildRequestConfig(options),
        });

        return response;
    }

    async delete(
        id: AnalysisBucket['id'],
        options?: APIRequestOptions,
    ): Promise<EntityRecordResponse<AnalysisBucket>> {
        const response = await this.call({
            method: 'DELETE',
            url: `analysis-buckets/${encodePathSegment(id)}`,
            ...buildRequestConfig(options),
        });

        return response.data;
    }
}
