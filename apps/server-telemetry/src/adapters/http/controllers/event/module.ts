/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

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
import type {
    EntityCollectionResponse,
    EntityRecordResponse,
    Event,
    EventInput,
    EventStatsResponse,
} from '@privateaim/telemetry-kit';
import { ForceLoggedInMiddleware, buildActorContext } from '@privateaim/server-http-kit';
import { RECORD_QUERY_PARAMETERS, describeQuerySchema } from '@privateaim/server-kit';
import type { IAppEvent } from 'routup';
import type { IEventService, IEventStatsService } from '../../../../core/entities/index.ts';
import { EVENT_STATS_QUERY_PARAMETERS, eventSchema } from '../../../../core/entities/index.ts';
import type { QueryParameter } from '../../../../core/query/index.ts';

/**
 * The parameters the list decodes: the schema's groups and aggregates belong
 * to the statistics alone.
 */
const LIST_QUERY_PARAMETERS: QueryParameter[] = ['fields', 'filters', 'pagination', 'relations', 'sorts'];

type EventControllerContext = {
    service: IEventService;
    statsService: IEventStatsService;
};

@DTags('events')
@DController('/events')
export class EventController {
    protected service: IEventService;

    protected statsService: IEventStatsService;

    constructor(ctx: EventControllerContext) {
        this.service = ctx.service;
        this.statsService = ctx.statsService;
    }

    @DPost('', [ForceLoggedInMiddleware])
    @DConsumes('application/json')
    @DStatus(201)
    async create(
        @DBody() data: Partial<EventInput>,
        @DContext() event: IAppEvent,
    ): Promise<EntityRecordResponse<Event>> {
        const actor = buildActorContext(event);
        const entity = await this.service.create(data, actor);

        return { data: entity, meta: {} };
    }

    @DGet('', [ForceLoggedInMiddleware])
    async getMany(
        @DContext() event: IAppEvent,
    ): Promise<EntityCollectionResponse<Event>> {
        const actor = buildActorContext(event);
        const query = useRequestQuery(event);
        const { data, meta } = await this.service.getMany(query, actor);

        return { data, meta: { ...meta, schema: describeQuerySchema(eventSchema, LIST_QUERY_PARAMETERS) } };
    }

    // ahead of `/:id`, which would read `@stats` as an id
    @DGet('/@stats', [ForceLoggedInMiddleware])
    async getStats(
        @DContext() event: IAppEvent,
    ): Promise<EventStatsResponse> {
        const actor = buildActorContext(event);
        const { data, meta } = await this.statsService.getMany(useRequestQuery(event), actor);

        return { data, meta: { ...meta, schema: describeQuerySchema(eventSchema, EVENT_STATS_QUERY_PARAMETERS) } };
    }

    @DGet('/:id', [ForceLoggedInMiddleware])
    async getOne(
        @DPath('id') id: string,
        @DContext() event: IAppEvent,
    ): Promise<EntityRecordResponse<Event>> {
        const actor = buildActorContext(event);
        const entity = await this.service.getOne(id, actor, useRequestQuery(event));

        return {
            data: entity,
            meta: { schema: describeQuerySchema(eventSchema, RECORD_QUERY_PARAMETERS) },
        };
    }

    @DDelete('/:id', [ForceLoggedInMiddleware])
    @DStatus(202)
    async drop(
        @DPath('id') id: string,
        @DContext() event: IAppEvent,
    ): Promise<EntityRecordResponse<Event>> {
        const actor = buildActorContext(event);
        const entity = await this.service.delete(id, actor);

        return { data: entity, meta: {} };
    }
}
