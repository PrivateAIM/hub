/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { AnalysisNode } from '@privateaim/core-kit';
import type {
    AnalysisNodeCreatePayload,
    AnalysisNodeStatsGroups,
    AnalysisNodeUpdatePayload,
    EntityCollectionResponse,
    EntityRecordResponse,
    EntityStatsResponse,
} from '@privateaim/core-http-kit';
import {
    DBody,
    DConsumes,
    DContext,
    DController,
    DDelete,
    DGet,
    DPath,
    DPost,
    DStatus,
    DTags,
} from '@routup/decorators';
import { useRequestQuery } from '@routup/basic/query';
import type { IAppEvent } from 'routup';
import { ForceLoggedInMiddleware, buildActorContext } from '@privateaim/server-http-kit';
import type { IStatsService } from '@privateaim/server-kit';
import {
    LIST_QUERY_PARAMETERS,
    RECORD_QUERY_PARAMETERS,
    STATS_QUERY_PARAMETERS,
    describeQuerySchema,
} from '@privateaim/server-kit';
import type { IAnalysisNodeService } from '../../../../../core/index.ts';
import { analysisNodeSchema } from '../../../../../core/index.ts';

type AnalysisNodeControllerContext = {
    service: IAnalysisNodeService;
    statsService: IStatsService<AnalysisNodeStatsGroups>;
};

@DTags('analysis-node')
@DController('/analysis-nodes')
export class AnalysisNodeController {
    protected service: IAnalysisNodeService;

    protected statsService: IStatsService<AnalysisNodeStatsGroups>;

    constructor(ctx: AnalysisNodeControllerContext) {
        this.service = ctx.service;
        this.statsService = ctx.statsService;
    }

    @DGet('', [ForceLoggedInMiddleware])
    async getMany(
        @DContext() event: IAppEvent,
    ): Promise<EntityCollectionResponse<AnalysisNode>> {
        const actor = buildActorContext(event);
        const query = useRequestQuery(event);
        const { data, meta } = await this.service.getMany(query, actor);

        return { data, meta: { ...meta, schema: describeQuerySchema(analysisNodeSchema, LIST_QUERY_PARAMETERS) } };
    }

    @DPost('', [ForceLoggedInMiddleware])
    @DConsumes('application/json')
    @DStatus(201)
    async add(
        @DBody() data: AnalysisNodeCreatePayload,
        @DContext() event: IAppEvent,
    ): Promise<EntityRecordResponse<AnalysisNode>> {
        const actor = buildActorContext(event);
        const entity = await this.service.create(data, actor);

        return { data: entity, meta: {} };
    }

    // ahead of `/:id`, which would read `@stats` as an id
    @DGet('/@stats', [ForceLoggedInMiddleware])
    async getStats(
        @DContext() event: IAppEvent,
    ): Promise<EntityStatsResponse<AnalysisNodeStatsGroups>> {
        const { data, meta } = await this.statsService.getMany(useRequestQuery(event), buildActorContext(event));

        return { data, meta: { ...meta, schema: describeQuerySchema(analysisNodeSchema, STATS_QUERY_PARAMETERS) } };
    }

    @DGet('/:id', [ForceLoggedInMiddleware])
    async getOne(
        @DPath('id') id: string,
        @DContext() event: IAppEvent,
    ): Promise<EntityRecordResponse<AnalysisNode>> {
        const actor = buildActorContext(event);
        const query = useRequestQuery(event);
        const entity = await this.service.getOne(id, actor, Object.keys(query).length > 0 ? query : undefined);

        return { data: entity, meta: { schema: describeQuerySchema(analysisNodeSchema, RECORD_QUERY_PARAMETERS) } };
    }

    @DPost('/:id', [ForceLoggedInMiddleware])
    @DConsumes('application/json')
    @DStatus(202)
    async edit(
        @DPath('id') id: string,
        @DBody() data: AnalysisNodeUpdatePayload,
        @DContext() event: IAppEvent,
    ): Promise<EntityRecordResponse<AnalysisNode>> {
        const actor = buildActorContext(event);
        const entity = await this.service.update(id, data, actor);

        return { data: entity, meta: {} };
    }

    @DDelete('/:id', [ForceLoggedInMiddleware])
    @DStatus(202)
    async drop(
        @DPath('id') id: string,
        @DContext() event: IAppEvent,
    ): Promise<EntityRecordResponse<AnalysisNode>> {
        const actor = buildActorContext(event);
        const entity = await this.service.delete(id, actor);

        return { data: entity, meta: {} };
    }
}
