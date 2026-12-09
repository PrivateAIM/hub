/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { IContainer } from 'eldin';
import type { IModule, ModuleDependency } from 'orkos';
import type { Server } from 'node:http';
import { App, defineCoreHandler, serve } from 'routup';
import {
    AUTHUP_CLIENT_MODULE_NAME,
    AuthupClientInjectionKey,
    EnvironmentName,
    Health,
    HealthInjectionKey,
    LoggerInjectionKey,
    RedisClientInjectionKey,
    RedisPublishClientInjectionKey,
    RedisSubscribeClientInjectionKey,
    createDatabaseHealthCheck,
    createHealthLogObserver,
} from '@privateaim/server-kit';
import {
    createAuthupTokenCache,
    createAuthupTokenVerifier,
    mountErrorMiddleware,
    mountHealthRoutes,
    mountMiddlewares,
} from '@privateaim/server-http-kit';
import type { AuthupTokenCacheCreateResult } from '@privateaim/server-http-kit';
import {
    createServer as createSocketServer,
    mountAuthorizationMiddleware,
    mountLoggingMiddleware,
} from '@privateaim/server-realtime-kit';
import { ConfigInjectionKey } from '../config/constants.ts';
import { DatabaseInjectionKey } from '../database/constants.ts';
import { registerControllers } from '../../../adapters/socket/register.ts';
import { createControllers } from './controller.ts';
import type { HTTPServer } from './types.ts';
import { HTTPInjectionKey } from './constants.ts';

export class HTTPModule implements IModule {
    readonly name = 'http';

    /**
     * `authupClient` is OPTIONAL but declared: this module `tryResolve`s the Authup
     * client to mount the authorization middleware (HTTP and socket), and that
     * middleware fails CLOSED without one - every route answers 401, every
     * socket is refused. Undeclared, `authupClient` was set up first only by
     * accident of graph depth, so a dependency change elsewhere could have
     * flipped the order and locked every caller out without a startup error.
     */
    readonly dependencies: (string | ModuleDependency)[] = [
        'config',
        'database',
        'wakeup',
        { name: AUTHUP_CLIENT_MODULE_NAME, optional: true },
    ];

    private instance: HTTPServer | undefined;

    private health: Health | undefined;

    private tokenCache: AuthupTokenCacheCreateResult | undefined;

    async setup(container: IContainer): Promise<void> {
        const config = container.resolve(ConfigInjectionKey);
        const logger = container.resolve(LoggerInjectionKey);

        // Every hop by default; TRUST_PROXY narrows whose X-Forwarded-For
        // entries name the client (audit IP, rate-limit key).
        const app = new App({ options: { trustProxy: config.trustProxy ?? true } });

        // Ahead of every middleware: probes are neither authenticated, rate
        // limited nor counted. Readiness waits on the database (1 s bound).
        this.health = new Health({
            readiness: [createDatabaseHealthCheck(container.resolve(DatabaseInjectionKey.DataSource))],
            onReadinessChange: createHealthLogObserver(logger),
        });
        container.register(HealthInjectionKey, { useValue: this.health });
        mountHealthRoutes(app, this.health);

        const isTestEnvironment = config.env === EnvironmentName.TEST;

        app.get('/', defineCoreHandler(() => ({ timestamp: Date.now() })));

        const controllers = createControllers(container);

        const authupResult = container.tryResolve(AuthupClientInjectionKey);
        const redisResult = container.tryResolve(RedisClientInjectionKey);

        // One bounded Redis client for every token verifier of this service.
        const tokenCache = createAuthupTokenCache({
            redis: redisResult.success ? redisResult.data : undefined,
            onError: (error) => logger.warn(`Token cache: ${error.message}`),
        });

        this.tokenCache = tokenCache;

        mountMiddlewares(app, {
            basic: true,
            cors: true,
            prometheus: !isTestEnvironment,
            rateLimit: isTestEnvironment ? false : { trustProxy: config.trustProxy },
            authorization: {
                authupClient: authupResult.success ?
                    authupResult.data :
                    undefined,
                redisClient: redisResult.success ?
                    redisResult.data :
                    undefined,
                tokenVerifier: createAuthupTokenVerifier({
                    baseURL: config.authupURL,
                    client: {
                        id: config.clientId,
                        secret: config.clientSecret,
                        realm: config.realm,
                    },
                    cache: tokenCache.cache,
                }),
            },
            swagger: false,
            decorators: { controllers },
        });

        mountErrorMiddleware(app, { logger });

        logger.debug('Starting http server...');

        const server = serve(app, {
            port: config.port,
            hostname: '0.0.0.0',
            silent: true,
            gracefulShutdown: false,
        });

        try {
            await server.ready();

            this.instance = server;

            if (server.url) {
                logger.debug(`Listening on ${server.url}`);
            }

            container.register(HTTPInjectionKey.Server, { useValue: server });

            // Socket.io server
            const redisPublishResult = container.tryResolve(RedisPublishClientInjectionKey);
            const redisSubscribeResult = container.tryResolve(RedisSubscribeClientInjectionKey);

            const socketServer = createSocketServer(server.node!.server as Server, {
                redisPublishClient: redisPublishResult.success ? redisPublishResult.data : undefined,
                redisSubscribeClient: redisSubscribeResult.success ? redisSubscribeResult.data : undefined,
                logger,
            });

            mountLoggingMiddleware(socketServer, { logger });

            mountAuthorizationMiddleware(socketServer, {
                authupClient: authupResult.success ? authupResult.data : undefined,
                baseURL: config.authupURL,
                tokenVerifier: createAuthupTokenVerifier({
                    baseURL: config.authupURL,
                    client: {
                        id: config.clientId,
                        secret: config.clientSecret,
                        realm: config.realm,
                    },
                    cache: tokenCache.cache,
                }),
                logger,
            });

            registerControllers(socketServer, { logger });

            logger.debug(`Socket.io server mounted on path: ${socketServer.path()}`);

            container.register(HTTPInjectionKey.SocketServer, { useValue: socketServer });
        } catch (e) {
            await server.close().catch(() => undefined);
            this.disposeTokenCache();

            throw e;
        }
    }

    async onReady(): Promise<void> {
        // Every module finished its setup: both probes may pass from now on.
        this.health?.markStarted();
    }

    async teardown(container: IContainer): Promise<void> {
        container.unregister(HealthInjectionKey);
        this.health = undefined;

        // Socket.IO disconnects its sockets first, then waits on the HTTP
        // server's close(), which only the close(true) below can end while an
        // SSE stream or a parked long-poll is open (#2036).
        const socketResult = container.tryResolve(HTTPInjectionKey.SocketServer);
        const socketClosing = socketResult.success ?
            socketResult.data.close() :
            Promise.resolve();

        if (!this.instance) {
            await socketClosing;
            this.disposeTokenCache();

            return;
        }

        container.unregister(HTTPInjectionKey.Server);

        try {
            // The shutdown hook drained before teardown runs: close the
            // connections still open instead of waiting on them.
            await Promise.all([socketClosing, this.instance.close(true)]);
        } finally {
            this.instance = undefined;
            this.disposeTokenCache();
        }
    }

    private disposeTokenCache(): void {
        this.tokenCache?.dispose();
        this.tokenCache = undefined;
    }
}
