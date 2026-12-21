/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type {
    AuthorizationEvaluatorInput,
    IAuthorizationCatalogCache,
    IPermissionEvaluator,
} from '@authup/access';
import { AuthZENPolicyDecisionPoint, AuthorizationCatalogCache } from '@authup/access';
import { createAuthZENClient } from '@authup/core-http-kit';
import { ScopeName } from '@authup/core-kit';
import { unwrapOAuth2Scope } from '@authup/specs';
import type { Logger } from '../logger/types.ts';
import { SignalBoundAuthZENClient } from './authzen.ts';
import { AUTHUP_DECISION_POINT_TIMEOUT } from './constants.ts';
import type {
    AuthupCatalogCacheCreateOptions,
    AuthupDecisionPointOptions,
    AuthupPolicySubject,
    AuthupTokenSubjectData,
} from './types.ts';

/**
 * What a policy may see for a token: ALWAYS its identity, and its grants only
 * when the token's scopes include `global`. Built straight from the token's
 * introspection and shared by the HTTP and socket middlewares, so hub spells
 * both the identity mapping and the gate once.
 *
 * Scope restricts what a caller can do, never who it is. A token without
 * `global` gets its identity placed with an EMPTY grant set, so:
 *
 * - the permission-binding policy (authup attaches it to every permission by
 *   default) finds nothing granted and denies — a permission DENIAL (403),
 *   not a missing-data error;
 * - identity-reading policies (`identity`, realm match, …) still evaluate
 *   against the real caller instead of against nobody.
 *
 * Authup applies the same rule since authup#3723 (`useRequestPolicyGrants`),
 * and since 1.0.0-beta.72 (authup#3773) its introspection reports no grants for
 * such a token either. Hub keeps the gate: it does not depend on the server's
 * version, and it is what pins the rule in hub's own specs.
 */
export function resolveAuthupPolicySubject(data: AuthupTokenSubjectData): AuthupPolicySubject {
    const scopes = unwrapOAuth2Scope(data.scope || []);

    return {
        identity: {
            id: data.sub,
            type: data.sub_kind,
            realmId: data.realm_id,
            realmName: data.realm_name,
            clientId: data.sub_kind === 'client' ? data.sub : null,
        },
        grants: scopes.includes(ScopeName.GLOBAL) ? data.permissions : [],
    };
}

/**
 * The authorization catalog cache of a resource server, shared by the HTTP
 * and the socket middleware: `GET /authorization` read with the service's
 * own Authup client, at most once per 60 s.
 *
 * With `decisionPoint` (opt-in, `AUTHUP_DECISION_POINT`), a permission the
 * local evaluator cannot decide (a policy type registered nowhere here, a
 * policy the catalog withholds) is asked of Authup's AuthZEN evaluation
 * endpoint instead of being denied. A locally settled denial is never asked
 * about. Every call is bounded by `timeout`, a service token renewal before
 * it included; a failure, a timeout or a
 * missing decision is reported to `onError` and abstains, so the permission
 * stays denied (fail closed). The request forwards the record's attributes
 * to Authup.
 */
export function createAuthupCatalogCache(options: AuthupCatalogCacheCreateOptions): IAuthorizationCatalogCache {
    const { client, decisionPoint } = options;

    if (!decisionPoint) {
        return new AuthorizationCatalogCache({ read: () => client.authorization.get() });
    }

    return new AuthorizationCatalogCache({
        read: () => client.authorization.get(),
        evaluator: {
            decisionPoints: [
                new AuthZENPolicyDecisionPoint({
                    client: new SignalBoundAuthZENClient(createAuthZENClient(client)),
                    timeout: decisionPoint.timeout ?? AUTHUP_DECISION_POINT_TIMEOUT,
                    onError: decisionPoint.onError,
                }),
            ],
        },
    });
}

/**
 * The decision point options of a service's `AUTHUP_DECISION_POINT`
 * (`config.authupDecisionPoint`): undefined when off, else the default
 * timeout and a warning per call the endpoint left undecided.
 */
export function resolveAuthupDecisionPoint(
    enabled: boolean | undefined,
    logger?: Logger,
): AuthupDecisionPointOptions | undefined {
    if (!enabled) {
        return undefined;
    }

    return {
        timeout: AUTHUP_DECISION_POINT_TIMEOUT,
        onError: (error) => {
            logger?.warn(`Authup decision point gave no decision: ${Error.isError(error) ? error.message : String(error)}`);
        },
    };
}

/**
 * An evaluator over the cached authorization catalog: the cache reads it at
 * most once per `maxAge` (60 s by default) per process, so a policy edited in
 * Authup applies within that window; a catalog a grant finds stale is re-read
 * once. All checks of the evaluator run locally.
 */
export async function createAuthupPermissionEvaluator(
    cache: IAuthorizationCatalogCache,
    input: Omit<AuthorizationEvaluatorInput, 'catalog'>,
): Promise<IPermissionEvaluator> {
    return cache.createEvaluator(input);
}
