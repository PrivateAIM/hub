/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { AnalysisNodeStatsGroups } from '@privateaim/core-http-kit';
import type { IStatsService } from '@privateaim/server-kit';
import { STATS_QUERY_PARAMETERS, StatsService } from '@privateaim/server-kit';
import { decodeQuery } from '../../query/index.ts';
import type { AnalysisStatsServiceContext } from '../analysis/types.ts';
import { analysisNodeSchema } from './schema.ts';
import { ANALYSIS_NODE_REACH_TARGET } from './service.ts';

/** Counts the analysis nodes the caller's list shows. A grant decided per row (`post`) counts nothing. */
export function createAnalysisNodeStatsService(ctx: AnalysisStatsServiceContext): IStatsService<AnalysisNodeStatsGroups> {
    return new StatsService({
        schema: analysisNodeSchema,
        decode: (query, actor) => decodeQuery(query, {
            schema: analysisNodeSchema,
            parameters: STATS_QUERY_PARAMETERS,
            throwOnFailure: true,
            actor,
        }),
        scope: async (query, actor) => ctx.reach.narrow(
            query,
            await ctx.reach.resolve(actor, ANALYSIS_NODE_REACH_TARGET),
        ),
        repository: ctx.repository,
        cache: ctx.cache,
    });
}
