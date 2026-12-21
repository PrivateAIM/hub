/*
 * Copyright (c) 2024.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { IClient } from '@authup/core-http-kit';
import type { AuthupDecisionPointOptions, Logger } from '@privateaim/server-kit';
import type { ITokenVerifier } from '@authup/server-adapter-kit';

export type AuthorizationMiddlewareRegistrationOptions = {
    tokenVerifier: ITokenVerifier,
    authupClient?: Pick<IClient, 'authorization' | 'authzen'>,
    baseURL?: string,
    /**
     * Set, a permission the local evaluator cannot decide is asked of
     * Authup's AuthZEN endpoint (`createAuthupCatalogCache`). Default: off.
     */
    decisionPoint?: AuthupDecisionPointOptions,
    logger?: Logger,
};
