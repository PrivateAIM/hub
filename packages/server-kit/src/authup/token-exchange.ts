/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { OAuth2TokenExchangeExtensionParameters } from '@authup/core-http-kit';
import { stripClientErrorRequest } from '@authup/core-http-kit';
import { getOAuth2TokenGrantExpiresIn } from '@authup/specs';
import { OAuth2Client, TokenTypeIdentifier } from '@hapic/oauth2';
import type { TokenGrantResponse } from '@hapic/oauth2';
import { ErrorCode, HubError } from '@privateaim/errors';
import { isObject } from '@privateaim/kit';
import { isClientErrorDueTimeout, isHttpResponseError } from 'hapic';
import { HTTPClientTimeout } from '../constants';
import type {
    AuthupTokenExchangeBody,
    AuthupTokenExchangeContext,
    AuthupTokenExchangeInput,
    AuthupTokenExchangeResult,
} from './types.ts';

/**
 * Exchange an access token for a capability token (RFC 8693) as the acting
 * client. A request or body read past the deadline is a 504
 * `upstream_timeout`; every other failure is a 502 `upstream_error`, a
 * refused subject token (`invalid_grant`) included: the caller's token was
 * authenticated before the exchange, so a refusal is a delegation problem,
 * and a 401 would sign the user out.
 */
export async function exchangeAuthupToken(
    ctx: AuthupTokenExchangeContext,
    input: AuthupTokenExchangeInput,
): Promise<AuthupTokenExchangeResult> {
    // hapic bounds dispatch and body read alike and keeps a sub-path of the
    // base URL (`https://host/auth` + `/token`). The request carries the
    // client secret and the subject token: an error (kept as the `cause` of
    // the HubError below, which the error middleware logs) escapes with the
    // request reduced to method and url, also in nested client-error causes.
    const client = new OAuth2Client({
        request: {
            baseURL: ctx.baseURL,
            timeout: HTTPClientTimeout.AUTHUP,
            errorTransform: stripClientErrorRequest,
        },
    });

    let data: TokenGrantResponse;

    try {
        // OAuth2 token-request parameters — spec-frozen, snake_case forever.
        // `cap` and `expires_in` are Authup extension parameters.
        data = await client.token.createWithTokenExchange<OAuth2TokenExchangeExtensionParameters>({
            subject_token: input.subjectToken,
            subject_token_type: TokenTypeIdentifier.ACCESS_TOKEN,
            audience: input.audience,
            cap: input.cap,
            expires_in: input.expiresIn,
            client_id: ctx.clientId,
            client_secret: ctx.clientSecret,
            realm_id: ctx.realm,
        });
    } catch (e) {
        if (isClientErrorDueTimeout(e)) {
            throw new HubError({
                code: ErrorCode.UPSTREAM_TIMEOUT,
                status: 504,
                message: 'The token exchange request to Authup timed out.',
                cause: e,
            });
        }

        if (isHttpResponseError(e)) {
            const body: AuthupTokenExchangeBody = isObject(e.response?.data) ? e.response.data : {};
            const detail = [body.error, body.error_description].filter(Boolean).join(': ');

            throw new HubError({
                code: 'upstream_error',
                status: 502,
                message: detail || `The token exchange failed (${e.status}).`,
            });
        }

        throw new HubError({
            code: 'upstream_error',
            status: 502,
            message: 'The token exchange request to Authup failed.',
            cause: e,
        });
    }

    if (!data.access_token) {
        throw new HubError({
            code: 'upstream_error',
            status: 502,
            message: 'Authup answered the token exchange without a token.',
        });
    }

    return {
        token: data.access_token,
        // without `expires_in` the token's own `exp` tells the lifetime
        expiresIn: getOAuth2TokenGrantExpiresIn(data) ?? 0,
    };
}
