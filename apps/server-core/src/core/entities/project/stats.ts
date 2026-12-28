/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { IStatsService, StatsServiceContext } from '@privateaim/server-kit';
import { STATS_QUERY_PARAMETERS, StatsService } from '@privateaim/server-kit';
import { decodeQuery } from '../../query/index.ts';
import { projectSchema } from './schema.ts';

/** Counts the projects the caller's list shows: every project. */
export function createProjectStatsService(ctx: StatsServiceContext): IStatsService<Record<never, never>> {
    return new StatsService({
        schema: projectSchema,
        decode: (query, actor) => decodeQuery(query, {
            schema: projectSchema,
            parameters: STATS_QUERY_PARAMETERS,
            throwOnFailure: true,
            actor,
        }),
        // the list has no gate beyond the login the route asks for
        scope: async (query) => query,
        repository: ctx.repository,
        cache: ctx.cache,
    });
}
