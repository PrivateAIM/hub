/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { AnalysisEvent } from '@privateaim/core-kit';
import type { EntityCollectionResponse } from '@privateaim/core-http-kit';
import {
    DContext,
    DController,
    DGet,
    DPath,
    DTags,
} from '@routup/decorators';
import { useRequestQuery } from '@routup/basic/query';
import type { IAppEvent } from 'routup';
import { ForceLoggedInMiddleware, buildActorContext } from '@privateaim/server-http-kit';
import { describeQuerySchema } from '@privateaim/server-kit';
import { analysisEventSchema } from '../../../../../core/index.ts';
import type { IAnalysisEventService } from '../../../../../core/index.ts';

type AnalysisEventControllerContext = {
    service: IAnalysisEventService;
};

@DTags('analysis')
@DController('/analyses')
export class AnalysisEventController {
    protected service: IAnalysisEventService;

    constructor(ctx: AnalysisEventControllerContext) {
        this.service = ctx.service;
    }

    @DGet('/:id/events', [ForceLoggedInMiddleware])
    async getMany(
        @DPath('id') id: string,
        @DContext() event: IAppEvent,
    ): Promise<EntityCollectionResponse<AnalysisEvent>> {
        const { data, meta } = await this.service.getMany(id, useRequestQuery(event), buildActorContext(event));

        return { data, meta: { ...meta, schema: describeQuerySchema(analysisEventSchema) } };
    }
}
