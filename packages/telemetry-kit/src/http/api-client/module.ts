/*
 * Copyright (c) 2022-2024.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { Client, HookName, isClientError } from 'hapic';
import { EventAPI, LogAPI } from '../../domains';
import type { ClientOptions, ITelemetryClient } from './types';
import { transformClientError } from './error';

export class APIClient extends Client implements ITelemetryClient {
    public readonly event : EventAPI;

    public readonly log : LogAPI;

    constructor(config: ClientOptions = {}) {
        super({
            // a redirect is refused (BaseAPI.call), never followed with the
            // request's credentials and body
            redirect: 'manual',
            ...config,
            errorTransform: config.errorTransform ?? transformClientError,
        });

        this.event = new EventAPI({ client: this });
        this.log = new LogAPI({ client: this });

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
}
