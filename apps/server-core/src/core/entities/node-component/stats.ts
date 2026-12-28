/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { narrowScopedQuery } from '@authup/access';
import type { NodeComponentStatsGroups } from '@privateaim/core-http-kit';
import type { IStatsService, StatsServiceContext } from '@privateaim/server-kit';
import { STATS_QUERY_PARAMETERS, StatsService } from '@privateaim/server-kit';
import { decodeQuery } from '../../query/index.ts';
import { scopeNodeRead } from '../node/scope.ts';
import { nodeComponentSchema } from './schema.ts';

/** Counts the components the caller's list shows: every one, given a node read permission. */
export function createNodeComponentStatsService(ctx: StatsServiceContext): IStatsService<NodeComponentStatsGroups> {
    return new StatsService({
        schema: nodeComponentSchema,
        decode: (query, actor) => decodeQuery(query, {
            schema: nodeComponentSchema,
            parameters: STATS_QUERY_PARAMETERS,
            throwOnFailure: true,
            actor,
        }),
        scope: async (query, actor) => narrowScopedQuery({
            ...await scopeNodeRead(query, actor, nodeComponentSchema),
            ownership: null,
        }),
        repository: ctx.repository,
        cache: ctx.cache,
    });
}
