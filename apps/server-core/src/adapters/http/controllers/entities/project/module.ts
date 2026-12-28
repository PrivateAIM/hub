/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { Project } from '@privateaim/core-kit';
import type {
    EntityCollectionResponse,
    EntityRecordResponse,
    EntityStatsResponse,
    ProjectCreatePayload,
    ProjectUpdatePayload,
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
import type { IProjectService } from '../../../../../core/index.ts';
import { projectSchema } from '../../../../../core/index.ts';

type ProjectControllerContext = {
    service: IProjectService;
    statsService: IStatsService<Record<never, never>>;
};

@DTags('projects')
@DController('/projects')
export class ProjectController {
    protected service: IProjectService;

    protected statsService: ProjectControllerContext['statsService'];

    constructor(ctx: ProjectControllerContext) {
        this.service = ctx.service;
        this.statsService = ctx.statsService;
    }

    @DGet('', [ForceLoggedInMiddleware])
    async getMany(
        @DContext() event: IAppEvent,
    ): Promise<EntityCollectionResponse<Project>> {
        const query = useRequestQuery(event);
        const { data, meta } = await this.service.getMany(query, buildActorContext(event));

        return { data, meta: { ...meta, schema: describeQuerySchema(projectSchema, LIST_QUERY_PARAMETERS) } };
    }

    @DPost('', [ForceLoggedInMiddleware])
    @DConsumes('application/json')
    @DStatus(201)
    async add(
        @DBody() data: ProjectCreatePayload,
        @DContext() event: IAppEvent,
    ): Promise<EntityRecordResponse<Project>> {
        const actor = buildActorContext(event);
        const entity = await this.service.create(data, actor);

        return { data: entity, meta: {} };
    }

    // ahead of `/:id`, which would read `@stats` as an id
    @DGet('/@stats', [ForceLoggedInMiddleware])
    async getStats(
        @DContext() event: IAppEvent,
    ): Promise<EntityStatsResponse> {
        const { data, meta } = await this.statsService.getMany(useRequestQuery(event), buildActorContext(event));

        return { data, meta: { ...meta, schema: describeQuerySchema(projectSchema, STATS_QUERY_PARAMETERS) } };
    }

    @DGet('/:id', [ForceLoggedInMiddleware])
    async getOne(
        @DPath('id') id: string,
        @DContext() event: IAppEvent,
    ): Promise<EntityRecordResponse<Project>> {
        const query = useRequestQuery(event);
        const entity = await this.service.getOne(id, buildActorContext(event), Object.keys(query).length > 0 ? query : undefined);

        return { data: entity, meta: { schema: describeQuerySchema(projectSchema, RECORD_QUERY_PARAMETERS) } };
    }

    @DPost('/:id', [ForceLoggedInMiddleware])
    @DConsumes('application/json')
    @DStatus(202)
    async edit(
        @DPath('id') id: string,
        @DBody() data: ProjectUpdatePayload,
        @DContext() event: IAppEvent,
    ): Promise<EntityRecordResponse<Project>> {
        const actor = buildActorContext(event);
        const entity = await this.service.update(id, data, actor);

        return { data: entity, meta: {} };
    }

    @DDelete('/:id', [ForceLoggedInMiddleware])
    @DStatus(202)
    async drop(
        @DPath('id') id: string,
        @DContext() event: IAppEvent,
    ): Promise<EntityRecordResponse<Project>> {
        const actor = buildActorContext(event);
        const entity = await this.service.delete(id, actor);

        return { data: entity, meta: {} };
    }
}
