/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import {
    EntityEventRedisHandler,
    EntityEventSocketHandler,
    LoggerConsoleTransport,
    LoggerInjectionKey,
    MessageBusInjectionKey,
    RedisClientInjectionKey,
} from '@privateaim/server-kit';
import {
    EntityEventHandler,
    EventComponentDispatcher,
    LoggerTransport,
    TELEMETRY_SILENT_MESSAGE_BUS_ROUTINGS,
} from '@privateaim/server-telemetry-kit';
import { LogChannel, LogFlag } from '@privateaim/telemetry-kit';
import { LogComponentWriteHandler } from './components/log/handlers/index.ts';
import { VictoriaLogsModule } from './modules/victoria-logs/index.ts';
import { HTTPModule } from './modules/http/index.ts';
import { ComponentsModule } from './modules/components/index.ts';
import { ServerTelemetryApplicationBuilder } from './builder.ts';

export function createApplication() {
    const builder = new ServerTelemetryApplicationBuilder()
        .withConfig()
        .withMessageBus({ silentRoutings: TELEMETRY_SILENT_MESSAGE_BUS_ROUTINGS })
        .withRedis()
        .withTaggedCache()
        .withAuthupHook()
        .withAuthupClient();

    builder.withEntityEvent({
        handlerFactory: (container) => {
            const handlers = [];

            const redisResult = container.tryResolve(RedisClientInjectionKey);

            if (redisResult.success) {
                handlers.push(new EntityEventRedisHandler(redisResult.data));
                handlers.push(new EntityEventSocketHandler(redisResult.data));
            }

            const eventDispatcher = new EventComponentDispatcher({ messageBus: container.resolve(MessageBusInjectionKey) });

            const loggerResult = container.tryResolve(LoggerInjectionKey);

            handlers.push(new EntityEventHandler({
                eventComponentDispatcher: eventDispatcher,
                logger: loggerResult.success ? loggerResult.data : undefined,
            }));

            return handlers;
        },
    });

    builder.withLogger({
        transports: [
            new LoggerConsoleTransport(),
            new LoggerTransport({
                labels: {
                    [LogFlag.SERVICE]: 'hub-server-telemetry',
                    [LogFlag.CHANNEL]: LogChannel.SYSTEM,
                },
                save: async (value) => {
                    try {
                        const component = new LogComponentWriteHandler();

                        await component.handle(value);
                    } catch (e) {
                        console.error(e);
                    }
                },
            }),
        ],
    });

    builder.withDatabase();

    const app = builder.build();

    app.addModule(new VictoriaLogsModule());
    app.addModule(new HTTPModule());
    app.addModule(new ComponentsModule());

    return app;
}
