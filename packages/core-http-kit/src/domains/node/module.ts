/*
 * Copyright (c) 2021-2024.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { EntityQueryInput } from '../../utils';
import { buildQueryString, nullifyEmptyObjectProperties } from '../../utils';
import type {
    Node,
    NodeComponent,
    NodeComponentReport,
    NodeComponentsReport,
} from '@privateaim/core-kit';
import { BaseAPI } from 'hapic';
import type { APIRequestOptions, EntityCollectionResponse, EntityRecordResponse } from '../types';
import { buildStatsURL } from '../stats';
import type { EntityStatsQuery, EntityStatsResponse } from '../stats';
import { buildRequestConfig, encodePathSegment } from '@authup/core-http-kit';
import type {
    INodeAPI,
    NodeClientCredentials,
    NodeClientCredentialsUpdate,
    NodeCreatePayload,
    NodeRegistryCredentials,
    NodeStatsGroups,
    NodeUpdatePayload,
} from './types';

export class NodeAPI extends BaseAPI implements INodeAPI {
    async getMany(record?: EntityQueryInput<Node>, options?: APIRequestOptions): Promise<EntityCollectionResponse<Node>> {
        const response = await this.call({
            method: 'GET',
            url: `nodes${buildQueryString(record)}`,
            ...buildRequestConfig(options),
        });

        return response.data;
    }

    async getStats(
        query?: EntityStatsQuery<Node>,
        options?: APIRequestOptions,
    ): Promise<EntityStatsResponse<NodeStatsGroups>> {
        const { data: response } = await this.call({
            method: 'GET',
            url: buildStatsURL('nodes', query),
            ...buildRequestConfig(options),
        });

        return response;
    }

    async getOne(
        id: Node['id'],
        record?: EntityQueryInput<Node>,
        options?: APIRequestOptions,
    ): Promise<EntityRecordResponse<Node>> {
        const response = await this.call({
            method: 'GET',
            url: `nodes/${encodePathSegment(id)}${buildQueryString(record)}`,
            ...buildRequestConfig(options),
        });

        return response.data;
    }

    async create(data: NodeCreatePayload, options?: APIRequestOptions): Promise<EntityRecordResponse<Node>> {
        const response = await this.call({
            method: 'POST',
            url: 'nodes',
            body: nullifyEmptyObjectProperties(data),
            ...buildRequestConfig(options),
        });

        return response.data;
    }

    async update(id: Node['id'], data: NodeUpdatePayload, options?: APIRequestOptions): Promise<EntityRecordResponse<Node>> {
        const response = await this.call({
            method: 'POST',
            url: `nodes/${encodePathSegment(id)}`,
            body: nullifyEmptyObjectProperties(data),
            ...buildRequestConfig(options),
        });

        return response.data;
    }

    async delete(id: Node['id'], options?: APIRequestOptions): Promise<EntityRecordResponse<Node>> {
        const response = await this.call({
            method: 'DELETE',
            url: `nodes/${encodePathSegment(id)}`,
            ...buildRequestConfig(options),
        });

        return response.data;
    }

    async runCommand(
        id: Node['id'],
        task: string,
        data: Record<string, any>,
        options?: APIRequestOptions,
    ): Promise<EntityRecordResponse<Node>> {
        const response = await this.call({
            method: 'POST',
            url: `nodes/${encodePathSegment(id)}/task`,
            body: { task, ...data },
            ...buildRequestConfig(options),
        });

        return response.data;
    }

    async getClientCredentials(id: Node['id'], options?: APIRequestOptions): Promise<NodeClientCredentials> {
        const response = await this.call({
            method: 'GET',
            url: `nodes/${encodePathSegment(id)}/client/credentials`,
            ...buildRequestConfig(options),
        });

        return response.data;
    }

    /**
     * Update the node client's credentials. An omitted `secret` rotates to a
     * fresh one; an omitted `name` / `displayName` leaves that field unchanged.
     * Returns the new credentials once.
     */
    async setClientCredentials(
        id: Node['id'],
        data?: NodeClientCredentialsUpdate,
        options?: APIRequestOptions,
    ): Promise<NodeClientCredentials> {
        const response = await this.call({
            method: 'POST',
            url: `nodes/${encodePathSegment(id)}/client/credentials`,
            body: data ?? {},
            ...buildRequestConfig(options),
        });

        return response.data;
    }

    /**
     * Read the node's own registry project credentials (Harbor robot account)
     * so it can authenticate against the docker registry. Accessible to the
     * node's own client without holding any management permission.
     */
    async getRegistryCredentials(id: Node['id'], options?: APIRequestOptions): Promise<NodeRegistryCredentials> {
        const response = await this.call({
            method: 'GET',
            url: `nodes/${encodePathSegment(id)}/registry/credentials`,
            ...buildRequestConfig(options),
        });

        return response.data;
    }

    async reportStatus(
        id: Node['id'],
        data: NodeComponentsReport,
        options?: APIRequestOptions,
    ): Promise<EntityCollectionResponse<NodeComponent>> {
        const response = await this.call({
            method: 'PUT',
            url: `nodes/${encodePathSegment(id)}/status`,
            body: data,
            ...buildRequestConfig(options),
        });

        return response.data;
    }

    async reportComponentStatus(
        id: Node['id'],
        name: NodeComponentReport['name'],
        data: Omit<NodeComponentReport, 'name'>,
        options?: APIRequestOptions,
    ): Promise<EntityRecordResponse<NodeComponent>> {
        const response = await this.call({
            method: 'PUT',
            url: `nodes/${encodePathSegment(id)}/components/${encodePathSegment(name)}/status`,
            body: data,
            ...buildRequestConfig(options),
        });

        return response.data;
    }
}
