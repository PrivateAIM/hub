/*
 * Copyright (c) 2021-2024.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { EntityQueryInput } from '../../utils';
import { buildQueryString } from '../../utils';
import type {
    Event,
    EventInput,
    EventStatsQuery,
    EventStatsResponse,
    IEventAPI,
} from './types';
import type { APIRequestOptions, EntityCollectionResponse, EntityRecordResponse } from '../types';
import { buildRequestConfig, encodePathSegment } from '@authup/core-http-kit';
import { BaseAPI } from 'hapic';

export class EventAPI extends BaseAPI implements IEventAPI {
    async getMany(record?: EntityQueryInput<Event>, options?: APIRequestOptions): Promise<EntityCollectionResponse<Event>> {
        const { data: response } = await this.call({
            method: 'GET',
            url: `events${buildQueryString(record)}`,
            ...buildRequestConfig(options),
        });

        return response;
    }

    async getStats(query?: EventStatsQuery, options?: APIRequestOptions): Promise<EventStatsResponse> {
        const { data: response } = await this.call({
            method: 'GET',
            url: `events/@stats${buildQueryString<Event>(query)}`,
            ...buildRequestConfig(options),
        });

        return response;
    }

    async getOne(
        id: Event['id'],
        record?: EntityQueryInput<Event>,
        options?: APIRequestOptions,
    ): Promise<EntityRecordResponse<Event>> {
        const { data: response } = await this.call({
            method: 'GET',
            url: `events/${encodePathSegment(id)}${buildQueryString(record)}`,
            ...buildRequestConfig(options),
        });

        return response;
    }

    async delete(id: Event['id'], options?: APIRequestOptions): Promise<EntityRecordResponse<Event>> {
        const { data: response } = await this.call({
            method: 'DELETE',
            url: `events/${encodePathSegment(id)}`,
            ...buildRequestConfig(options),
        });

        return response;
    }

    async create(data: Partial<EventInput>, options?: APIRequestOptions): Promise<EntityRecordResponse<Event>> {
        const { data: response } = await this.call({
            method: 'POST',
            url: 'events',
            body: data,
            ...buildRequestConfig(options),
        });

        return response;
    }
}
