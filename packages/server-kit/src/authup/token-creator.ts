/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { AuthupClientTokenCreatorCreateContext, AuthupUserTokenCreatorCreateContext } from './types';

import type { TokenCreator } from '@authup/core-http-kit';
import type { TokenGrantResponse } from '@hapic/oauth2';
import { OAuth2Client } from '@hapic/oauth2';
import { HubError } from '@privateaim/errors';
import { HTTPClientTimeout } from '../constants';

type TokenCreatorResponse = Awaited<ReturnType<TokenCreator>>;

// Upstream: authup/authup#3988 (local narrowing until @authup/specs makes expires_in optional)
// @hapic/oauth2 >= 4.4 types `expires_in` as optional (RFC 6749 §5.1), while
// authup's TokenCreator still requires it. Authup always sends it, so a
// response without one is refused instead of guessing a lifetime.
function requireExpiresIn(response: TokenGrantResponse): TokenCreatorResponse {
    if (typeof response.expires_in !== 'number') {
        throw new HubError({
            code: 'upstream_error',
            status: 502,
            message: 'The Authup token response carries no expires_in.',
        });
    }

    return { ...response, expires_in: response.expires_in };
}

/**
 * authup's remote token verifier bounds the token mint only by this client.
 */
export function createAuthupClientTokenCreator(ctx: AuthupClientTokenCreatorCreateContext): TokenCreator {
    const client = new OAuth2Client({ request: { baseURL: ctx.baseURL, timeout: HTTPClientTimeout.AUTHUP } });

    // OAuth2 token-request parameters — spec-frozen, snake_case forever.
    return () => client.token.createWithClientCredentials({
        client_id: ctx.clientId,
        client_secret: ctx.clientSecret,
        realm_id: ctx.realm,
    }).then(requireExpiresIn);
}

export function createAuthupUserTokenCreator(ctx: AuthupUserTokenCreatorCreateContext): TokenCreator {
    const client = new OAuth2Client({ request: { baseURL: ctx.baseURL, timeout: HTTPClientTimeout.AUTHUP } });

    // OAuth2 token-request parameters — spec-frozen, snake_case forever.
    return () => client.token.createWithPassword({
        username: ctx.name,
        password: ctx.password,
        realm_id: ctx.realm,
    }).then(requireExpiresIn);
}
