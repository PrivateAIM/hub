/*
 * Copyright (c) 2024.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { IClient } from '@authup/core-http-kit';
import type { Logger } from '@privateaim/server-kit';
import type { ITokenVerifier } from '@authup/server-adapter-kit';

export type AuthorizationMiddlewareRegistrationOptions = {
    tokenVerifier: ITokenVerifier,
    // Upstream: authup/authup#3988 (only the catalog read: authup's Client no longer satisfies the whole IClient under @hapic/oauth2 >= 4.4)
    authupClient?: Pick<IClient, 'authorization'>,
    baseURL?: string,
    logger?: Logger,
};
