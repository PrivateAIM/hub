/*
 * Copyright (c) 2021-2024.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { Registry, RegistryAPICommand, RegistryProject } from '@privateaim/core-kit';
import { ServiceID } from '@privateaim/core-kit';
import { BaseAPI } from 'hapic';
import { nullifyEmptyObjectProperties } from '../../utils';
import type { APIRequestOptions } from '../types';
import { buildRequestConfig, encodePathSegment } from '@authup/core-http-kit';
import type { IServiceAPI } from './types';

export class ServiceAPI extends BaseAPI implements IServiceAPI {
    /**
     * Service commands are a protocol surface, not an entity record: the
     * endpoint acknowledges with 202 and an empty body, so there is nothing
     * to unwrap.
     */
    async runCommand(
        id: `${ServiceID}`,
        command: string,
        data?: Record<string, any>,
        options?: APIRequestOptions,
    ): Promise<void> {
        data = data || {};

        await this.call({
            method: 'POST',
            url: `services/${encodePathSegment(id)}/command`,
            body: nullifyEmptyObjectProperties({ command, ...data }),
            ...buildRequestConfig(options),
        });
    }

    async runRegistryCommand(
        command: `${RegistryAPICommand}`,
        data: {
            id: Registry['id'] | RegistryProject['id'],
            [key: string]: any
        },
        options?: APIRequestOptions,
    ): Promise<void> {
        return this.runCommand(ServiceID.REGISTRY, command, data, options);
    }
}
