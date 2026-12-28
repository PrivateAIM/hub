/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { narrowScopedQuery } from '@authup/access';
import { STATS_QUERY_PARAMETERS, StatsService } from '@privateaim/server-kit';
import { decodeQuery } from '../../query/index.ts';
import { eventSchema } from './schema.ts';
import { scopeEventRead } from './scope.ts';
import type { EventStatsServiceContext, IEventStatsService } from './types.ts';

export function createEventStatsService(ctx: EventStatsServiceContext): IEventStatsService {
    return new StatsService({
        schema: eventSchema,
        decode: (query) => decodeQuery(query, { schema: eventSchema, parameters: STATS_QUERY_PARAMETERS }),
        scope: async (query, actor) => narrowScopedQuery({ ...await scopeEventRead(query, actor), ownership: null }),
        repository: ctx.repository,
        retentionDays: ctx.retentionDays,
        meta: { retentionDays: ctx.retentionDays },
        cache: ctx.cache,
        now: ctx.now,
    });
}
