/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { NodeComponent } from '@privateaim/core-kit';
import type {
    EntityCollectionResponse,
    EntityStatsResponse,
    NodeComponentStatsGroups,
} from '@privateaim/core-http-kit';
import {
    DContext,
    DController,
    DGet,
    DTags,
} from '@routup/decorators';
import { useRequestQuery } from '@routup/basic/query';
import type { IAppEvent } from 'routup';
import { ForceLoggedInMiddleware, buildActorContext } from '@privateaim/server-http-kit';
import type { IStatsService } from '@privateaim/server-kit';
import {
    LIST_QUERY_PARAMETERS,
    STATS_QUERY_PARAMETERS,
    describeQuerySchema,
} from '@privateaim/server-kit';
import type { INodeComponentService } from '../../../../../core/index.ts';
import { nodeComponentSchema } from '../../../../../core/index.ts';

type NodeComponentControllerContext = {
    service: INodeComponentService;
    statsService: IStatsService<NodeComponentStatsGroups>;
};

@DTags('node')
@DController('/node-components')
export class NodeComponentController {
    protected service: INodeComponentService;

    protected statsService: IStatsService<NodeComponentStatsGroups>;

    constructor(ctx: NodeComponentControllerContext) {
        this.service = ctx.service;
        this.statsService = ctx.statsService;
    }

    @DGet('', [ForceLoggedInMiddleware])
    async getMany(
        @DContext() event: IAppEvent,
    ): Promise<EntityCollectionResponse<NodeComponent>> {
        const query = useRequestQuery(event);
        const { data, meta } = await this.service.getMany(query, buildActorContext(event));

        return { data, meta: { ...meta, schema: describeQuerySchema(nodeComponentSchema, LIST_QUERY_PARAMETERS) } };
    }

    @DGet('/@stats', [ForceLoggedInMiddleware])
    async getStats(
        @DContext() event: IAppEvent,
    ): Promise<EntityStatsResponse<NodeComponentStatsGroups>> {
        const { data, meta } = await this.statsService.getMany(useRequestQuery(event), buildActorContext(event));

        return { data, meta: { ...meta, schema: describeQuerySchema(nodeComponentSchema, STATS_QUERY_PARAMETERS) } };
    }
}
