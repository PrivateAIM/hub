/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { RedisClientInjectionKey, TaggedCacheInjectionKey } from '@privateaim/server-kit';
import type { IContainer } from 'eldin';
import { EventController } from '../../../adapters/http/controllers/event/module.ts';
import { LogController } from '../../../adapters/http/controllers/log/module.ts';
import { RootController } from '../../../adapters/http/controllers/root/index.ts';
import { EventService } from '../../../core/entities/event/service.ts';
import { EventStatsService, TaggedEventStatsCache } from '../../../core/entities/event/stats/index.ts';
import { LogService } from '../../../core/services/log/service.ts';
import type { LogStore } from '../../../core/services/log-store/types.ts';
import { ConfigInjectionKey } from '../config/constants.ts';
import { DatabaseInjectionKey } from '../database/constants.ts';
import { LogStoreInjectionKey } from '../victoria-logs/constants.ts';

export function createControllers(container: IContainer): Record<string, any>[] {
    const eventRepository = container.resolve(DatabaseInjectionKey.EventRepository);
    const eventService = new EventService({ repository: eventRepository });

    // without Redis the service keeps its own, size-bounded cache
    const taggedCache = container.tryResolve(TaggedCacheInjectionKey);
    const isShared = container.tryResolve(RedisClientInjectionKey).success;

    const eventStatsService = new EventStatsService({
        repository: eventRepository,
        retentionDays: container.resolve(ConfigInjectionKey).eventRetentionDays,
        cache: taggedCache.success && isShared ? new TaggedEventStatsCache(taggedCache.data) : undefined,
    });

    const logStoreResult = container.tryResolve(LogStoreInjectionKey);
    let logStore: LogStore | undefined;

    if (logStoreResult.success) {
        logStore = logStoreResult.data;
    }

    const controllers: Record<string, any>[] = [
        new EventController({ service: eventService, statsService: eventStatsService }),
        new RootController(),
    ];

    if (logStore) {
        controllers.push(new LogController({ service: new LogService({ store: logStore }) }));
    }

    return controllers;
}
