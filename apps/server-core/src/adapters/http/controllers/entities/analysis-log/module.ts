/*
 * Copyright (c) 2021-2024.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { DomainType } from '@privateaim/core-kit';
import type { EntityCollectionResponse } from '@privateaim/core-http-kit';
import type { Log, LogLevel, ITelemetryClient as TelemetryClient } from '@privateaim/telemetry-kit';
import { LogFlag } from '@privateaim/telemetry-kit';
import { BadRequestError } from '@privateaim/errors';
import {
    DContext,
    DController,
    DDelete,
    DGet,
    DStatus,
    DTags,
} from '@routup/decorators';
import { useRequestQuery } from '@routup/basic/query';
import type { FiltersBuildInput } from '@rapiq/core';
import type { IAppEvent } from 'routup';
import { ForceLoggedInMiddleware, buildActorContext } from '@privateaim/server-http-kit';
import { collectRootFilterValues, describeQuerySchema } from '@privateaim/server-kit';
import { analysisLogSchema, decodeQuery } from '../../../../../core/index.ts';
import type { IAnalysisLogAccessService } from '../../../../../core/services/analysis-log-access/index.ts';
import { LogAccessIntent } from '../../../../../core/services/analysis-log-access/index.ts';

type AnalysisLogControllerContext = {
    accessService: IAnalysisLogAccessService;
    telemetryClient?: TelemetryClient;
};

@DTags('analysis')
@DController('/analysis-logs')
export class AnalysisLogController {
    protected accessService: IAnalysisLogAccessService;

    protected telemetryClient?: TelemetryClient;

    constructor(ctx: AnalysisLogControllerContext) {
        this.accessService = ctx.accessService;
        this.telemetryClient = ctx.telemetryClient;
    }

    @DGet('', [ForceLoggedInMiddleware])
    async getMany(
        @DContext() event: IAppEvent,
    ): Promise<EntityCollectionResponse<Log>> {
        const actor = buildActorContext(event);
        const query = await decodeQuery(useRequestQuery(event), { schema: analysisLogSchema, actor });

        const filtersNormalized = collectRootFilterValues(query);

        if (!filtersNormalized.analysisId) {
            throw new BadRequestError('The filter analysisId must be defined.');
        }

        // The store is queried with server-core's own credentials and cannot
        // tell callers apart: authorize against the analysis first.
        await this.accessService.assertAnalysisLogAccess(
            filtersNormalized.analysisId,
            actor,
            LogAccessIntent.READ,
        );

        const filters : FiltersBuildInput<Log> = {
            labels: {
                [LogFlag.REF_TYPE]: DomainType.ANALYSIS,
                [LogFlag.REF_ID]: filtersNormalized.analysisId,
            },
        };

        if (filtersNormalized.level) {
            filters.level = filtersNormalized.level as LogLevel;
        }

        if (this.telemetryClient) {
            const { data, meta } = await this.telemetryClient.log.getMany({
                filters,
                pagination: {
                    limit: query.pagination.limit,
                    offset: query.pagination.offset,
                },
            });

            return { data, meta: { ...meta, schema: describeQuerySchema(analysisLogSchema) } };
        }

        return {
            data: [],
            meta: {
                total: 0,
                limit: 50,
                offset: 0,
                schema: describeQuerySchema(analysisLogSchema),
            },
        };
    }

    @DDelete('', [ForceLoggedInMiddleware])
    @DStatus(202)
    async drop(
        @DContext() event: IAppEvent,
    ) {
        const actor = buildActorContext(event);
        const query = await decodeQuery(useRequestQuery(event), {
            schema: analysisLogSchema,
            parameters: ['filters'],
            actor,
        });

        const filtersNormalized = collectRootFilterValues(query);

        if (!filtersNormalized.analysisId) {
            throw new BadRequestError('The filter analysisId must be defined.');
        }

        await this.accessService.assertAnalysisLogAccess(
            filtersNormalized.analysisId,
            actor,
            LogAccessIntent.DELETE,
        );

        const filters : FiltersBuildInput<Log> = {
            labels: {
                [LogFlag.REF_TYPE]: DomainType.ANALYSIS,
                [LogFlag.REF_ID]: filtersNormalized.analysisId,
            },
            time: `${((BigInt(Math.floor(Date.now() / 1000) - (60 * 60 * 24 * 31 * 12 * 10))) * 1_000_000n).toString()}`,
        };

        if (filtersNormalized.level) {
            filters.level = filtersNormalized.level as LogLevel;
        }

        if (this.telemetryClient) {
            await this.telemetryClient.log.deleteMany({ filters });
        }

        return null;
    }
}
