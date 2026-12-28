/*
 * Copyright (c) 2021-2024.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { EntityQueryInput } from '../../utils';
import { buildQueryString, nullifyEmptyObjectProperties } from '../../utils';
import type { ProjectNode } from '@privateaim/core-kit';
import { BaseAPI } from 'hapic';
import type { APIRequestOptions, EntityCollectionResponse, EntityRecordResponse } from '../types';
import { buildStatsURL } from '../stats';
import type { EntityStatsQuery, EntityStatsResponse } from '../stats';
import { buildRequestConfig, encodePathSegment } from '@authup/core-http-kit';
import type {
    IProjectNodeAPI,
    ProjectNodeCreatePayload,
    ProjectNodeStatsGroups,
    ProjectNodeUpdatePayload,
} from './types';

export class ProjectNodeAPI extends BaseAPI implements IProjectNodeAPI {
    async getMany(
        record?: EntityQueryInput<ProjectNode>,
        options?: APIRequestOptions,
    ): Promise<EntityCollectionResponse<ProjectNode>> {
        const response = await this.call({
            method: 'GET',
            url: `project-nodes${buildQueryString(record)}`,
            ...buildRequestConfig(options),
        });

        return response.data;
    }

    async getStats(
        query?: EntityStatsQuery<ProjectNode>,
        options?: APIRequestOptions,
    ): Promise<EntityStatsResponse<ProjectNodeStatsGroups>> {
        const { data: response } = await this.call({
            method: 'GET',
            url: buildStatsURL('project-nodes', query),
            ...buildRequestConfig(options),
        });

        return response;
    }

    async getOne(
        id: ProjectNode['id'],
        record?: EntityQueryInput<ProjectNode>,
        options?: APIRequestOptions,
    ): Promise<EntityRecordResponse<ProjectNode>> {
        const response = await this.call({
            method: 'GET',
            url: `project-nodes/${encodePathSegment(id)}${buildQueryString(record)}`,
            ...buildRequestConfig(options),
        });

        return response.data;
    }

    async create(data: ProjectNodeCreatePayload, options?: APIRequestOptions): Promise<EntityRecordResponse<ProjectNode>> {
        const response = await this.call({
            method: 'POST',
            url: 'project-nodes',
            body: data,
            ...buildRequestConfig(options),
        });

        return response.data;
    }

    async update(
        id: ProjectNode['id'],
        data: ProjectNodeUpdatePayload,
        options?: APIRequestOptions,
    ): Promise<EntityRecordResponse<ProjectNode>> {
        const response = await this.call({
            method: 'POST',
            url: `project-nodes/${encodePathSegment(id)}`,
            body: nullifyEmptyObjectProperties(data),
            ...buildRequestConfig(options),
        });

        return response.data;
    }

    async delete(id: ProjectNode['id'], options?: APIRequestOptions): Promise<EntityRecordResponse<ProjectNode>> {
        const response = await this.call({
            method: 'DELETE',
            url: `project-nodes/${encodePathSegment(id)}`,
            ...buildRequestConfig(options),
        });

        return response.data;
    }
}
