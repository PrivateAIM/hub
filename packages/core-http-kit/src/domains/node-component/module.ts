/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { NodeComponent } from '@privateaim/core-kit';
import { BaseAPI } from 'hapic';
import type { EntityQueryInput } from '../../utils';
import { buildQueryString } from '../../utils';
import type { APIRequestOptions, EntityCollectionResponse } from '../types';
import { buildStatsURL } from '../stats';
import type { EntityStatsQuery, EntityStatsResponse } from '../stats';
import { buildRequestConfig } from '@authup/core-http-kit';
import type {
    INodeComponentAPI,
    NodeComponentStatsGroups,
} from './types';

export class NodeComponentAPI extends BaseAPI implements INodeComponentAPI {
    async getMany(
        record?: EntityQueryInput<NodeComponent>,
        options?: APIRequestOptions,
    ): Promise<EntityCollectionResponse<NodeComponent>> {
        const response = await this.call({
            method: 'GET',
            url: `node-components${buildQueryString(record)}`,
            ...buildRequestConfig(options),
        });

        return response.data;
    }

    async getStats(
        query?: EntityStatsQuery<NodeComponent>,
        options?: APIRequestOptions,
    ): Promise<EntityStatsResponse<NodeComponentStatsGroups>> {
        const { data: response } = await this.call({
            method: 'GET',
            url: buildStatsURL('node-components', query),
            ...buildRequestConfig(options),
        });

        return response;
    }
}
