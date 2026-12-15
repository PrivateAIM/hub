/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { AuthupClientTokenCreatorCreateContext, AuthupUserTokenCreatorCreateContext } from './types';

import type { TokenCreator } from '@authup/core-http-kit';
import { createClientTokenCreator, createUserTokenCreator } from '@authup/core-http-kit';
import { HTTPClientTimeout } from '../constants';

/**
 * authup's remote token verifier bounds the token mint only by this client.
 */
export function createAuthupClientTokenCreator(ctx: AuthupClientTokenCreatorCreateContext): TokenCreator {
    return createClientTokenCreator({
        id: ctx.clientId,
        secret: ctx.clientSecret,
        realmId: ctx.realm,
    }, { client: { baseURL: ctx.baseURL, timeout: HTTPClientTimeout.AUTHUP } });
}

export function createAuthupUserTokenCreator(ctx: AuthupUserTokenCreatorCreateContext): TokenCreator {
    return createUserTokenCreator({
        name: ctx.name,
        password: ctx.password,
        realmId: ctx.realm,
    }, { client: { baseURL: ctx.baseURL, timeout: HTTPClientTimeout.AUTHUP } });
}
