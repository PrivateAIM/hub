/*
 * Copyright (c) 2021-2024.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { EntityQueryInput } from '../../utils';
import { buildQueryString } from '../../utils';
import { nullifyEmptyObjectProperties } from '@privateaim/kit';
import type { APIRequestOptions, EntityCollectionResponse, EntityRecordResponse } from '../types';
import { buildRequestConfig, encodePathSegment } from '@authup/core-http-kit';
import type { Bucket, BucketCreatePayload, IBucketAPI } from './types';
import { StorageBaseAPI } from '../base';
import type { BucketFile } from '../bucket-file';

export class BucketAPI extends StorageBaseAPI implements IBucketAPI {
    async getMany(record?: EntityQueryInput<Bucket>, options?: APIRequestOptions): Promise<EntityCollectionResponse<Bucket>> {
        const response = await this.call({
            method: 'GET',
            url: `buckets${buildQueryString(record)}`,
            ...buildRequestConfig(options),
        });

        return response.data;
    }

    async getOne(
        id: Bucket['id'],
        record?: EntityQueryInput<Bucket>,
        options?: APIRequestOptions,
    ): Promise<EntityRecordResponse<Bucket>> {
        const response = await this.call({
            method: 'GET',
            url: `buckets/${encodePathSegment(id)}${buildQueryString(record)}`,
            ...buildRequestConfig(options),
        });

        return response.data;
    }

    async create(data: BucketCreatePayload, options?: APIRequestOptions): Promise<EntityRecordResponse<Bucket>> {
        const response = await this.call({
            method: 'POST',
            url: 'buckets',
            body: nullifyEmptyObjectProperties(data),
            ...buildRequestConfig(options),
        });

        return response.data;
    }

    async delete(id: Bucket['id'], options?: APIRequestOptions): Promise<EntityRecordResponse<Bucket>> {
        const response = await this.call({
            method: 'DELETE',
            url: `buckets/${encodePathSegment(id)}`,
            ...buildRequestConfig(options),
        });

        return response.data;
    }

    async clear(id: Bucket['id'], options?: APIRequestOptions): Promise<EntityRecordResponse<Bucket>> {
        const response = await this.call({
            method: 'POST',
            url: `buckets/${encodePathSegment(id)}/clear`,
            ...buildRequestConfig(options),
        });

        return response.data;
    }

    async update(
        id: Bucket['id'],
        data: Partial<BucketCreatePayload>,
        options?: APIRequestOptions,
    ): Promise<EntityRecordResponse<Bucket>> {
        const response = await this.call({
            method: 'POST',
            url: `buckets/${encodePathSegment(id)}`,
            body: nullifyEmptyObjectProperties(data),
            ...buildRequestConfig(options),
        });

        return response.data;
    }

    async upload(
        id: Bucket['id'],
        formData: FormData,
        options?: APIRequestOptions,
    ): Promise<EntityCollectionResponse<BucketFile>> {
        const response = await this.call({
            method: 'POST',
            url: `buckets/${encodePathSegment(id)}/upload`,
            body: formData,
            headers: { 'Content-Type': 'multipart/form-data' },
            // an upload streams its body; the timer would cut it off
            timeout: 0,
            ...buildRequestConfig(options),
        });

        return response.data;
    }

    getStreamPath(id: string): string {
        return `buckets/${encodePathSegment(id)}/stream`;
    }

    getStreamURL(id: BucketFile['id']) : string {
        return this.resolveURL(this.getStreamPath(id));
    }

    async stream(id: Bucket['id'], options?: APIRequestOptions) : Promise<ReadableStream<any>> {
        const response = await this.call({
            url: this.getStreamPath(id),
            responseType: 'stream',
            // the timer would keep running while the body is read
            timeout: 0,
            ...buildRequestConfig(options),
        });

        if (typeof response.data === 'undefined') {
            throw new Error('The stream response did not return a body.');
        }

        return response.data;
    }
}
