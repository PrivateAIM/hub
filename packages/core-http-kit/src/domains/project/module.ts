/*
 * Copyright (c) 2021-2024.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { EntityQueryInput } from '../../utils';
import { buildQueryString, nullifyEmptyObjectProperties } from '../../utils';
import type { Project } from '@privateaim/core-kit';
import { BaseAPI } from 'hapic';
import type { APIRequestOptions, EntityCollectionResponse, EntityRecordResponse } from '../types';
import { buildStatsURL } from '../stats';
import type { EntityStatsQuery, EntityStatsResponse } from '../stats';
import { buildRequestConfig, encodePathSegment } from '@authup/core-http-kit';
import type { IProjectAPI, ProjectCreatePayload, ProjectUpdatePayload } from './types';

export class ProjectAPI extends BaseAPI implements IProjectAPI {
    async getMany(record?: EntityQueryInput<Project>, options?: APIRequestOptions): Promise<EntityCollectionResponse<Project>> {
        const response = await this.call({
            method: 'GET',
            url: `projects${buildQueryString(record)}`,
            ...buildRequestConfig(options),
        });

        return response.data;
    }

    async getStats(
        query?: EntityStatsQuery<Project>,
        options?: APIRequestOptions,
    ): Promise<EntityStatsResponse> {
        const { data: response } = await this.call({
            method: 'GET',
            url: buildStatsURL('projects', query),
            ...buildRequestConfig(options),
        });

        return response;
    }

    async getOne(
        id: Project['id'],
        record?: EntityQueryInput<Project>,
        options?: APIRequestOptions,
    ): Promise<EntityRecordResponse<Project>> {
        const response = await this.call({
            method: 'GET',
            url: `projects/${encodePathSegment(id)}${buildQueryString(record)}`,
            ...buildRequestConfig(options),
        });

        return response.data;
    }

    async create(data: ProjectCreatePayload, options?: APIRequestOptions): Promise<EntityRecordResponse<Project>> {
        const response = await this.call({
            method: 'POST',
            url: 'projects',
            body: nullifyEmptyObjectProperties(data),
            ...buildRequestConfig(options),
        });

        return response.data;
    }

    async delete(id: Project['id'], options?: APIRequestOptions): Promise<EntityRecordResponse<Project>> {
        const response = await this.call({
            method: 'DELETE',
            url: `projects/${encodePathSegment(id)}`,
            ...buildRequestConfig(options),
        });

        return response.data;
    }

    async update(
        id: Project['id'],
        data: ProjectUpdatePayload,
        options?: APIRequestOptions,
    ): Promise<EntityRecordResponse<Project>> {
        const response = await this.call({
            method: 'POST',
            url: `projects/${encodePathSegment(id)}`,
            body: nullifyEmptyObjectProperties(data),
            ...buildRequestConfig(options),
        });

        return response.data;
    }
}
