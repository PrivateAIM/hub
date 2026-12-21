/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { IContainer } from 'eldin';
import type { IModule, ModuleDependency } from 'orkos';
import type { Server } from 'node:http';
import { App, serve } from 'routup';
import {
    AUTHUP_CLIENT_MODULE_NAME,
    AuthupClientInjectionKey,
    EnvironmentName,
    Health,
    HealthInjectionKey,
    LoggerInjectionKey,
    MESSAGE_BUS_MODULE_NAME,
    RedisClientInjectionKey,
    RedisPublishClientInjectionKey,
    RedisSubscribeClientInjectionKey,
    createDatabaseHealthCheck,
    createHealthLogObserver,
    resolveAuthupDecisionPoint,
} from '@privateaim/server-kit';
import {
    createAuthupTokenCache,
    createAuthupTokenVerifier,
    mountErrorMiddleware,
    mountHealthRoutes,
    mountMiddlewares,
} from '@privateaim/server-http-kit';
import type { AuthupTokenCacheCreateResult, MiddlewareSwaggerOptions } from '@privateaim/server-http-kit';
import {
    AnalysisEventController,
    AnalysisLogController,
    AnalysisNodeLogController,
    RootController,
} from '../../../adapters/http/controllers/index.ts';
import { createSocketServer } from '../../../adapters/socket/server.ts';
import { AnalysisEventService } from '../../../core/entities/analysis-event/index.ts';
import { AnalysisBucketAccess } from '../../../core/services/analysis-bucket-access/index.ts';
import { AnalysisLogAccessService } from '../../../core/services/analysis-log-access/index.ts';
import { AnalysisReachService } from '../../../core/services/analysis-reach/index.ts';
import { ConfigInjectionKey } from '../config/constants.ts';
import { DatabaseInjectionKey } from '../database/constants.ts';
import { TelemetryClientInjectionKey } from '../telemetry-client/constants.ts';
import { createControllers } from './controller.ts';
import type { HTTPModuleOptions, HTTPServer  } from './types.ts';
import { HTTPInjectionKey } from './constants.ts';

export class HTTPModule implements IModule {
    readonly name = 'http';

    /**
     * `telemetryClient` is OPTIONAL but declared: this module `tryResolve`s
     * that token while constructing the log controllers, so it must be set up
     * first WHEN PRESENT. Without declaring it, the ordering held only by
     * accident of graph depth (`telemetryClient` depends on `config` alone,
     * while `http` waits on `analysis`) — which would break silently if either
     * module's dependencies changed.
     *
     * `authupClient` is declared OPTIONAL for the same reason: this module
     * `tryResolve`s the Authup client to mount the authorization middleware
     * (HTTP and socket), and that middleware fails CLOSED without one — every
     * route answers 401, every socket is refused, with no startup error.
     *
     * `components` is declared OPTIONAL for the same reason: this module
     * `tryResolve`s its registry dispatcher; without it, registry commands
     * fail and the Harbor webhook controller is not mounted.
     */
    readonly dependencies: (string | ModuleDependency)[] = [
        'config',
        'database',
        'analysis',
        MESSAGE_BUS_MODULE_NAME,
        { name: 'telemetryClient', optional: true },
        { name: AUTHUP_CLIENT_MODULE_NAME, optional: true },
        { name: 'components', optional: true },
    ];

    private options: HTTPModuleOptions;

    private instance: HTTPServer | undefined;

    private socket: ReturnType<typeof createSocketServer> | undefined;

    private health: Health | undefined;

    private tokenCache: AuthupTokenCacheCreateResult | undefined;

    constructor(options: HTTPModuleOptions = {}) {
        this.options = options;
    }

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

        let swagger: MiddlewareSwaggerOptions | boolean;

        if (!isTestEnvironment) {
            swagger = { baseURL: config.publicURL };
        } else {
            swagger = false;
        }

        // Create DI-wired controller instances from container
        const controllers = createControllers(container);

        const telemetryClientResult = container.tryResolve(TelemetryClientInjectionKey);
        const telemetryClient = telemetryClientResult.success ? telemetryClientResult.data : undefined;

        const analysisRepository = container.resolve(DatabaseInjectionKey.AnalysisRepository);
        const analysisNodeRepository = container.resolve(DatabaseInjectionKey.AnalysisNodeRepository);
        const nodeRepository = container.resolve(DatabaseInjectionKey.NodeRepository);
        const analysisReach = new AnalysisReachService({
            analysisNodeRepository,
            analysisRepository,
            nodeRepository,
        });
        const analysisLogAccessService = new AnalysisLogAccessService({
            analysisRepository,
            analysisNodeRepository,
            nodeRepository,
            reach: analysisReach,
        });
        const analysisEventService = new AnalysisEventService({
            analysisRepository,
            analysisBucketRepository: container.resolve(DatabaseInjectionKey.AnalysisBucketRepository),
            analysisNodeRepository,
            nodeRepository,
            bucketAccess: new AnalysisBucketAccess({
                reach: analysisReach,
                analysisRepository,
                analysisNodeRepository,
            }),
            reach: analysisReach,
            eventAPI: telemetryClient?.event,
        });

        const authupResult = container.tryResolve(AuthupClientInjectionKey);
        const redisResult = container.tryResolve(RedisClientInjectionKey);

        // One bounded Redis client for the HTTP and the socket verifier.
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
                decisionPoint: resolveAuthupDecisionPoint(config.authupDecisionPoint, logger),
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
            swagger,
            decorators: {
                controllers: [
                    // DI-wired instances
                    ...controllers,

                    // Telemetry-coupled (DI-wired instances)
                    new AnalysisLogController({ accessService: analysisLogAccessService, telemetryClient }),
                    new AnalysisNodeLogController({ accessService: analysisLogAccessService, telemetryClient }),
                    new AnalysisEventController({ service: analysisEventService }),

                    // Workflows
                    RootController,
                ],
            },
        });

        mountErrorMiddleware(app, { logger });

        container.register(HTTPInjectionKey.App, { useValue: app });

        if (this.options.skipServer) {
            return;
        }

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

            if (this.options.socket) {
                const redisPubResult = container.tryResolve(RedisPublishClientInjectionKey);
                const redisSubResult2 = container.tryResolve(RedisSubscribeClientInjectionKey);

                this.socket = createSocketServer(server.node!.server as Server, {
                    config,
                    authupClient: authupResult.success ? authupResult.data : undefined,
                    logger,
                    redisPublishClient: redisPubResult.success ? redisPubResult.data : undefined,
                    redisSubscribeClient: redisSubResult2.success ? redisSubResult2.data : undefined,
                    tokenCache: tokenCache.cache,
                });
            }
        } catch (e) {
            await this.socket?.close().catch(() => undefined);
            this.socket = undefined;
            await server.close().catch(() => undefined);
            this.instance = undefined;
            this.disposeTokenCache();

            throw e;
        }
    }

    async onReady(): Promise<void> {
        // Every module finished its setup: both probes may pass from now on.
        this.health?.markStarted();
    }

    async teardown(container: IContainer): Promise<void> {
        container.unregister(HTTPInjectionKey.App);
        container.unregister(HealthInjectionKey);
        this.health = undefined;

        if (!this.instance) {
            this.disposeTokenCache();

            return;
        }

        container.unregister(HTTPInjectionKey.Server);

        try {
            await this.socket?.close();
        } finally {
            this.socket = undefined;

            try {
                await this.instance.close();
            } finally {
                this.instance = undefined;
                this.disposeTokenCache();
            }
        }
    }

    private disposeTokenCache(): void {
        this.tokenCache?.dispose();
        this.tokenCache = undefined;
    }
}
