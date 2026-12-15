/*
 * Copyright (c) 2021-2024.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { EntityQueryInput } from '../../utils';
import { buildQueryString, nullifyEmptyObjectProperties } from '../../utils';
import type { RegistryProject } from '@privateaim/core-kit';
import { BaseAPI } from 'hapic';
import type { APIRequestOptions, EntityCollectionResponse, EntityRecordResponse } from '../types';
import { buildRequestConfig, encodePathSegment } from '@authup/core-http-kit';
import type { IRegistryProjectAPI, RegistryProjectCreatePayload, RegistryProjectUpdatePayload } from './types';

export class RegistryProjectAPI extends BaseAPI implements IRegistryProjectAPI {
    async getMany(
        record?: EntityQueryInput<RegistryProject>,
        options?: APIRequestOptions,
    ): Promise<EntityCollectionResponse<RegistryProject>> {
        const response = await this.call({
            method: 'GET',
            url: `registry-projects${buildQueryString(record)}`,
            ...buildRequestConfig(options),
        });

        return response.data;
    }

    async getOne(
        id: RegistryProject['id'],
        record?: EntityQueryInput<RegistryProject>,
        options?: APIRequestOptions,
    ): Promise<EntityRecordResponse<RegistryProject>> {
        const response = await this.call({
            method: 'GET',
            url: `registry-projects/${encodePathSegment(id)}${buildQueryString(record)}`,
            ...buildRequestConfig(options),
        });

        return response.data;
    }

    async create(
        data: RegistryProjectCreatePayload,
        options?: APIRequestOptions,
    ): Promise<EntityRecordResponse<RegistryProject>> {
        const response = await this.call({
            method: 'POST',
            url: 'registry-projects',
            body: nullifyEmptyObjectProperties(data),
            ...buildRequestConfig(options),
        });

        return response.data;
    }

    async update(
        id: RegistryProject['id'],
        data: RegistryProjectUpdatePayload,
        options?: APIRequestOptions,
    ): Promise<EntityRecordResponse<RegistryProject>> {
        const response = await this.call({
            method: 'POST',
            url: `registry-projects/${encodePathSegment(id)}`,
            body: nullifyEmptyObjectProperties(data),
            ...buildRequestConfig(options),
        });

        return response.data;
    }

    async delete(id: RegistryProject['id'], options?: APIRequestOptions): Promise<EntityRecordResponse<RegistryProject>> {
        const response = await this.call({
            method: 'DELETE',
            url: `registry-projects/${encodePathSegment(id)}`,
            ...buildRequestConfig(options),
        });

        return response.data;
    }
}
