/*
 * Copyright (c) 2021-2024.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { EntityQueryInput } from '../../utils';
import { buildQueryString } from '../../utils';
import type { AnalysisNodeLog } from '@privateaim/core-kit';
import type { Log } from '@privateaim/telemetry-kit';
import { BaseAPI } from 'hapic';
import type { APIRequestOptions, EntityCollectionResponse, EntityRecordResponse } from '../types';
import { buildRequestConfig } from '@authup/core-http-kit';
import type { IAnalysisNodeLogAPI } from './types';

export class AnalysisNodeLogAPI extends BaseAPI implements IAnalysisNodeLogAPI {
    async getMany(
        record: EntityQueryInput<AnalysisNodeLog> = {},
        options?: APIRequestOptions,
    ): Promise<EntityCollectionResponse<Log>> {
        const { data: response } = await this.call({
            method: 'GET',
            url: `analysis-node-logs${buildQueryString(record)}`,
            ...buildRequestConfig(options),
        });

        return response;
    }

    async delete(record: EntityQueryInput<AnalysisNodeLog> = {}, options?: APIRequestOptions): Promise<void> {
        await this.call({
            method: 'DELETE',
            url: `analysis-node-logs${buildQueryString(record)}`,
            ...buildRequestConfig(options),
        });
    }

    async create(data: Partial<AnalysisNodeLog>, options?: APIRequestOptions): Promise<EntityRecordResponse<Log>> {
        const { data: response } = await this.call({
            method: 'POST',
            url: 'analysis-node-logs',
            body: data,
            ...buildRequestConfig(options),
        });

        return response;
    }
}
