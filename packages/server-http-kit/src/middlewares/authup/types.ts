/*
 * Copyright (c) 2024.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { IPermissionEvaluator } from '@authup/access';
import type { ITokenCache, ITokenVerifier, TokenVerificationData } from '@authup/server-adapter-kit';
import type { Client as RedisClient } from 'redis-extension';
import type { IAppEvent } from 'routup';
import type { Client as AuthupClient } from '@authup/core-http-kit';
import type { AuthupDecisionPointOptions } from '@privateaim/server-kit';

export type AuthTokenVerifierClientContext = {
    id: string,
    secret: string,
    /**
     * The realm the client belongs to.
     */
    realm: string,
};

export type AuthTokenVerifierCreateContext = {
    /**
     * The Authup URL. Without it the verifier refuses every token.
     */
    baseURL?: string,
    /**
     * The Authup client the verifier introspects as. It mints the
     * introspection token (client credentials) and names the result-cache
     * namespace, so a verifier never serves a result cached for another
     * client.
     */
    client: AuthTokenVerifierClientContext,
    /**
     * The result cache. Build it with `createAuthupTokenCache`, which runs a
     * Redis cache on a dedicated bounded client. Default: process memory.
     */
    cache?: ITokenCache,
};

export type AuthupTokenCacheCreateInput = {
    /**
     * The service's Redis client. The cache runs on a duplicate of it; the
     * client itself is left as it is.
     */
    redis?: RedisClient,
    /**
     * Called with each error of the dedicated client.
     */
    onError?: (error: Error) => void,
};

export type AuthupTokenCacheCreateResult = {
    cache: ITokenCache,
    /**
     * Disconnects the dedicated Redis client. Call it on teardown.
     */
    dispose: () => void,
};

export type AuthCapabilityTokenVerifierCreateContext = {
    /**
     * The Authup URL (its `/jwks` verifies the signature). Without it the
     * verifier refuses every token.
     */
    baseURL?: string,
    /**
     * The `aud` a capability token must name to be accepted here.
     */
    audience: string,
    /**
     * Resolves the id of the one client whose exchanges are accepted
     * (`act.sub`): the service that judges each request before minting.
     * Any other client able to exchange for `audience` is refused (401).
     */
    trustedClientId: () => Promise<string>,
    cache?: ITokenCache,
};

export type AuthorizationMiddlewareCapabilityOptions = {
    /**
     * Build it with `createAuthupCapabilityTokenVerifier`. It verifies a
     * bearer whose payload names `kind: capability_token`, and the query
     * token.
     */
    verifier: ITokenVerifier,
    /**
     * The query parameter carrying a short-lived (`exp - iat <= 60`)
     * capability token. Default: `dt`.
     */
    queryParameter?: string,
};

/**
 * Builds the permission evaluator of an identity request from the verified
 * access-token data.
 */
export type AuthorizationMiddlewarePermissionEvaluatorFactory = (
    data: TokenVerificationData,
    event: IAppEvent,
) => IPermissionEvaluator | Promise<IPermissionEvaluator>;

export type AuthorizationMiddlewareRegistrationOptions = {
    /**
     * Set, capability tokens are accepted beside access tokens: from the
     * `Authorization` header, then from the query parameter. A capability
     * request gets `capability`, never an identity or a permission evaluator.
     * Unset, a capability token is verified like an access token, which
     * refuses it, and the query parameter is ignored.
     */
    capability?: AuthorizationMiddlewareCapabilityOptions,
    /**
     * Reads the authorization catalog of the default permission evaluator.
     * Without it and without `permissionEvaluator` the middleware attaches
     * no identity, so every `ForceLoggedInMiddleware` route answers 401
     * (fail closed). Not read when `permissionEvaluator` is set.
     */
    authupClient?: AuthupClient,
    /**
     * Builds the permission evaluator of each identity request from the
     * verified token data. Set, no authorization catalog is cached or read
     * and `authupClient` is not needed; identity, scopes and token are
     * attached as with the default. A factory that throws fails the request
     * and attaches nothing. Default: the Authup catalog evaluator (reads
     * `GET /authorization`, cached 60 s), over the token's grants.
     */
    permissionEvaluator?: AuthorizationMiddlewarePermissionEvaluatorFactory,
    /**
     * Set, a permission the catalog evaluator cannot decide (a policy type
     * registered nowhere here, a policy the catalog withholds) is asked of
     * Authup's AuthZEN endpoint instead of being denied
     * (`createAuthupCatalogCache`). Default: off. Not read when
     * `permissionEvaluator` is set.
     */
    decisionPoint?: AuthupDecisionPointOptions,
    redisClient?: RedisClient,
    /**
     * Build it with `createAuthupTokenVerifier`, which refuses malformed
     * tokens before introspection.
     */
    tokenVerifier: ITokenVerifier,
};
