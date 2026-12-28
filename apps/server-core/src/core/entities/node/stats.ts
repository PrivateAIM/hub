/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { narrowScopedQuery } from '@authup/access';
import type { NodeStatsGroups } from '@privateaim/core-http-kit';
import type { IStatsService, StatsServiceContext } from '@privateaim/server-kit';
import { STATS_QUERY_PARAMETERS, StatsService } from '@privateaim/server-kit';
import { decodeQuery } from '../../query/index.ts';
import { nodeSchema } from './schema.ts';
import { scopeNodeRead } from './scope.ts';

/** Counts the nodes the caller's list shows: every node, given a read permission. */
export function createNodeStatsService(ctx: StatsServiceContext): IStatsService<NodeStatsGroups> {
    return new StatsService({
        schema: nodeSchema,
        decode: (query, actor) => decodeQuery(query, {
            schema: nodeSchema,
            parameters: STATS_QUERY_PARAMETERS,
            throwOnFailure: true,
            actor,
        }),
        scope: async (query, actor) => narrowScopedQuery({ ...await scopeNodeRead(query, actor), ownership: null }),
        repository: ctx.repository,
        cache: ctx.cache,
    });
}
