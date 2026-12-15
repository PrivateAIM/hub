/*
 * Copyright (c) 2022-2024.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import {
    Client,
    HookName,
    createBearerTokenHook,
    isClientError,
    isClientErrorWithStatusCode,
} from 'hapic';
import { BucketAPI, BucketFileAPI } from '../../domains';
import type {
    ClientOptions,
    IStorageClient,
    StorageAuthorizationOptions,
    StorageAuthorizationResolver,
} from './types';
import { transformClientError } from './error';

export class APIClient extends Client implements IStorageClient {
    public readonly bucket : BucketAPI;

    public readonly bucketFile : BucketFileAPI;

    constructor(config: ClientOptions = {}) {
        super({
            // a redirect is refused (BaseAPI.call), never followed with the
            // request's credentials and body
            redirect: 'manual',
            ...config,
            errorTransform: config.errorTransform ?? transformClientError,
        });

        this.bucket = new BucketAPI({ client: this });
        this.bucketFile = new BucketFileAPI({ client: this });

        this.on(HookName.RESPONSE_ERROR, ((error) => {
            if (
                isClientError(error) &&
                error.response &&
                error.response.data &&
                typeof error.response.data.message === 'string'
            ) {
                error.message = error.response.data.message;
            }

            throw error;
        }));
    }

    withAuthorization(
        resolve: StorageAuthorizationResolver,
        options: StorageAuthorizationOptions = {},
    ) : IStorageClient {
        const client = this.createScopedClient();

        // the scoped client authorizes with the resolved capability only,
        // never with an Authorization header inherited from this client
        client.unsetAuthorizationHeader();

        client.on(HookName.REQUEST, (options) => {
            // a stream request dispatches without a method, which means GET
            const method = (options.method ?? 'GET').toUpperCase();

            options.bearerToken = () => resolve({ method });

            return options;
        });

        // sends the token only to the storage origin and resolves it again on a retry
        client.on(HookName.REQUEST, createBearerTokenHook({
            options: {},
            origins: () => [client.getBaseURL()],
        }));

        if (options.onRefused) {
            const { onRefused } = options;

            client.on(HookName.RESPONSE_ERROR, ((error) => {
                if (isClientError(error) && isClientErrorWithStatusCode(error, [401, 403])) {
                    // a stream request dispatches without a method, which means GET
                    onRefused({ method: (error.request.method ?? 'GET').toUpperCase() });
                }

                throw error;
            }));
        }

        return client;
    }

    /**
     * A copy with this client's defaults (base URL, timeout), headers and
     * transport, but none of its hooks: the scoped client authorizes through
     * its own resolver, not through an authentication hook attached here.
     */
    protected createScopedClient() : APIClient {
        return new APIClient(this.toOptions());
    }
}
