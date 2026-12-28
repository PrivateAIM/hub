/*
 * Copyright (c) 2021-2024.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { EntityQueryInput } from '../../utils';
import { buildQueryString } from '../../utils';
import type { AnalysisNode } from '@privateaim/core-kit';
import { BaseAPI } from 'hapic';
import type { APIRequestOptions, EntityCollectionResponse, EntityRecordResponse } from '../types';
import { buildStatsURL } from '../stats';
import type { EntityStatsQuery, EntityStatsResponse } from '../stats';
import { buildRequestConfig, encodePathSegment } from '@authup/core-http-kit';
import type {
    AnalysisNodeCreatePayload,
    AnalysisNodeStatsGroups,
    AnalysisNodeUpdatePayload,
    IAnalysisNodeAPI,
} from './types';

export class AnalysisNodeAPI extends BaseAPI implements IAnalysisNodeAPI {
    async getMany(
        record?: EntityQueryInput<AnalysisNode>,
        options?: APIRequestOptions,
    ): Promise<EntityCollectionResponse<AnalysisNode>> {
        const { data: response } = await this.call({
            method: 'GET',
            url: `analysis-nodes${buildQueryString(record)}`,
            ...buildRequestConfig(options),
        });

        return response;
    }

    async getStats(
        query?: EntityStatsQuery<AnalysisNode>,
        options?: APIRequestOptions,
    ): Promise<EntityStatsResponse<AnalysisNodeStatsGroups>> {
        const { data: response } = await this.call({
            method: 'GET',
            url: buildStatsURL('analysis-nodes', query),
            ...buildRequestConfig(options),
        });

        return response;
    }

    async getOne(
        id: AnalysisNode['id'],
        record?: EntityQueryInput<AnalysisNode>,
        options?: APIRequestOptions,
    ): Promise<EntityRecordResponse<AnalysisNode>> {
        const { data: response } = await this.call({
            method: 'GET',
            url: `analysis-nodes/${encodePathSegment(id)}${buildQueryString(record)}`,
            ...buildRequestConfig(options),
        });

        return response;
    }

    async delete(id: AnalysisNode['id'], options?: APIRequestOptions): Promise<EntityRecordResponse<AnalysisNode>> {
        const { data: response } = await this.call({
            method: 'DELETE',
            url: `analysis-nodes/${encodePathSegment(id)}`,
            ...buildRequestConfig(options),
        });

        return response;
    }

    async update(
        id: AnalysisNode['id'],
        data: AnalysisNodeUpdatePayload,
        options?: APIRequestOptions,
    ): Promise<EntityRecordResponse<AnalysisNode>> {
        const { data: response } = await this.call({
            method: 'POST',
            url: `analysis-nodes/${encodePathSegment(id)}`,
            body: data,
            ...buildRequestConfig(options),
        });

        return response;
    }

    async create(
        data: AnalysisNodeCreatePayload,
        options?: APIRequestOptions,
    ): Promise<EntityRecordResponse<AnalysisNode>> {
        const { data: response } = await this.call({
            method: 'POST',
            url: 'analysis-nodes',
            body: data,
            ...buildRequestConfig(options),
        });

        return response;
    }
}
