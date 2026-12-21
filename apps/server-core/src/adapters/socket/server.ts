/*
 * Copyright (c) 2021-2024.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { AuthorizationMiddlewareRegistrationOptions, Socket, SocketData } from '@privateaim/server-realtime-kit';
import type {
    CTSEvents,
    STCEvents,
    STSEvents,
} from '@privateaim/core-realtime-kit';
import { createAuthupTokenVerifier } from '@privateaim/server-http-kit';
import type { AuthupTokenCacheCreateResult } from '@privateaim/server-http-kit';
import type { BaseServerConfig, Logger } from '@privateaim/server-kit';
import { resolveAuthupDecisionPoint } from '@privateaim/server-kit';
import {
    createServer,
    mountAuthorizationMiddleware,
    mountLoggingMiddleware,
} from '@privateaim/server-realtime-kit';
import { LogChannel, LogFlag } from '@privateaim/telemetry-kit';
import type { Server as HTTPServer } from 'node:http';
import type { Client as RedisClient } from 'redis-extension';
import type { Server } from 'socket.io';
import { buildSocketSubscribeError } from './error.ts';
import { SOCKET_NAMESPACE_PATTERN, assertSocketNamespaceReach, resolveSocketNamespaceId } from './reach.ts';
import { registerSocketControllers } from './register.ts';

type SocketServerContext = {
    config: BaseServerConfig;
    authupClient?: AuthorizationMiddlewareRegistrationOptions['authupClient'];
    logger?: Logger;
    redisPublishClient?: RedisClient;
    redisSubscribeClient?: RedisClient;
    /**
     * The token result cache, shared with the HTTP verifier.
     */
    tokenCache?: AuthupTokenCacheCreateResult['cache'];
};

export function createSocketServer(
    httpServer: HTTPServer,
    ctx: SocketServerContext,
) : Server {
    const server = createServer<
        CTSEvents,
        STCEvents,
        STSEvents,
        SocketData
    >(httpServer, {
        logger: ctx.logger,
        redisPublishClient: ctx.redisPublishClient,
        redisSubscribeClient: ctx.redisSubscribeClient,
    });

    const nsp = server.of(SOCKET_NAMESPACE_PATTERN);

    if (ctx.logger) {
        mountLoggingMiddleware(nsp, { logger: ctx.logger });
    }

    mountAuthorizationMiddleware(nsp, {
        authupClient: ctx.authupClient,
        decisionPoint: resolveAuthupDecisionPoint(ctx.config.authupDecisionPoint, ctx.logger),
        baseURL: ctx.config.authupURL,
        tokenVerifier: createAuthupTokenVerifier({
            baseURL: ctx.config.authupURL,
            client: {
                id: ctx.config.clientId,
                secret: ctx.config.clientSecret,
                realm: ctx.config.realm,
            },
            cache: ctx.tokenCache,
        }),
        logger: ctx.logger,
    });

    nsp.use(async (socket: Socket, next) => {
        if (!socket.data.identity) {
            next();

            return;
        }

        socket.data.namespaceId = resolveSocketNamespaceId(socket.nsp.name);

        try {
            await assertSocketNamespaceReach(socket.data);
        } catch (e) {
            ctx.logger?.error({
                message: `Socket/${socket.id}: Realm ${socket.data.identity.realmName} is not permitted for the namespace ${socket.nsp.name}.`,
                [LogFlag.CHANNEL]: LogChannel.WEBSOCKET,
            });

            next(buildSocketSubscribeError(e));

            return;
        }

        next();
    });

    registerSocketControllers(nsp);

    return server;
}
