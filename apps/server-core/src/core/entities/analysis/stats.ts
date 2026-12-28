/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { AnalysisStatsGroups } from '@privateaim/core-http-kit';
import type { IStatsService } from '@privateaim/server-kit';
import { STATS_QUERY_PARAMETERS, StatsService } from '@privateaim/server-kit';
import { decodeQuery } from '../../query/index.ts';
import { ANALYSIS_REACH_TARGET } from '../../services/analysis-reach/constants.ts';
import { analysisSchema } from './schema.ts';
import type { AnalysisStatsServiceContext } from './types.ts';

/**
 * Counts the analyses the caller's list shows, participation included. A
 * grant decided per row (`post`) counts nothing.
 */
export function createAnalysisStatsService(ctx: AnalysisStatsServiceContext): IStatsService<AnalysisStatsGroups> {
    return new StatsService({
        schema: analysisSchema,
        decode: (query, actor) => decodeQuery(query, {
            schema: analysisSchema,
            parameters: STATS_QUERY_PARAMETERS,
            throwOnFailure: true,
            actor,
        }),
        scope: async (query, actor) => ctx.reach.narrow(
            query,
            await ctx.reach.resolve(actor, ANALYSIS_REACH_TARGET, { query }),
        ),
        repository: ctx.repository,
        cache: ctx.cache,
    });
}
