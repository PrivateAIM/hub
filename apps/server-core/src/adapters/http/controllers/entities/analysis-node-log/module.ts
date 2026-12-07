/*
 * Copyright (c) 2021-2024.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { pickRecord } from '@authup/kit';
import type { AnalysisNodeLog } from '@privateaim/core-kit';
import { AnalysisNodeLogValidator, DomainType  } from '@privateaim/core-kit';
import type { EntityCollectionResponse, EntityRecordResponse } from '@privateaim/core-http-kit';
import type { Log, LogLevel, ITelemetryClient as TelemetryClient } from '@privateaim/telemetry-kit';
import { LogChannel, LogFlag } from '@privateaim/telemetry-kit';
import { BadRequestError } from '@privateaim/errors';
import {
    DBody,
    DConsumes,
    DContext,
    DController,
    DDelete,
    DGet,
    DPost,
    DStatus,
    DTags,
} from '@routup/decorators';
import { useRequestQuery } from '@routup/basic/query';
import type { FiltersBuildInput } from '@rapiq/core';
import type { IAppEvent } from 'routup';
import { ForceLoggedInMiddleware, buildActorContext } from '@privateaim/server-http-kit';
import { collectRootFilterValues, describeQuerySchema } from '@privateaim/server-kit';
import { analysisNodeLogSchema, decodeQuery } from '../../../../../core/index.ts';
import type { IAnalysisLogAccessService } from '../../../../../core/services/analysis-log-access/index.ts';
import { LogAccessIntent } from '../../../../../core/services/analysis-log-access/index.ts';

type AnalysisNodeLogControllerContext = {
    accessService: IAnalysisLogAccessService;
    telemetryClient?: TelemetryClient;
};

@DTags('analysis')
@DController('/analysis-node-logs')
export class AnalysisNodeLogController {
    protected accessService: IAnalysisLogAccessService;

    protected telemetryClient?: TelemetryClient;

    constructor(ctx: AnalysisNodeLogControllerContext) {
        this.accessService = ctx.accessService;
        this.telemetryClient = ctx.telemetryClient;
    }

    @DGet('', [ForceLoggedInMiddleware])
    async getMany(
        @DContext() event: IAppEvent,
    ): Promise<EntityCollectionResponse<Log>> {
        const actor = buildActorContext(event);
        const query = await decodeQuery(useRequestQuery(event), { schema: analysisNodeLogSchema, actor });

        const filtersNormalized = collectRootFilterValues(query);

        if (!filtersNormalized.analysisId || !filtersNormalized.nodeId) {
            throw new BadRequestError('The filters nodeId and analysisId must be defined.');
        }

        // The store is queried with server-core's own credentials and cannot
        // tell callers apart: authorize against the analysis and node first.
        await this.accessService.assertAnalysisNodeLogAccess(
            filtersNormalized.analysisId,
            filtersNormalized.nodeId,
            actor,
            LogAccessIntent.READ,
        );

        const filters : FiltersBuildInput<Log> = {
            labels: {
                [LogFlag.REF_TYPE]: DomainType.ANALYSIS_NODE,
                analysisId: filtersNormalized.analysisId,
                nodeId: filtersNormalized.nodeId,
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

            return { data, meta: { ...meta, schema: describeQuerySchema(analysisNodeLogSchema) } };
        }

        return {
            data: [],
            meta: {
                total: 0,
                limit: 50,
                offset: 0,
                schema: describeQuerySchema(analysisNodeLogSchema),
            },
        };
    }

    @DPost('', [ForceLoggedInMiddleware])
    @DConsumes('application/json')
    @DStatus(202)
    async add(
        @DBody() body: Partial<AnalysisNodeLog>,
        @DContext() event: IAppEvent,
    ): Promise<EntityRecordResponse<Log>> {
        const validator = new AnalysisNodeLogValidator();
        const data = await validator.run(body, { group: 'create' });

        await this.accessService.assertAnalysisNodeLogCreate(data.analysisId, data.nodeId, buildActorContext(event));

        const labels : Record<string, string> = {};
        const labelsRaw = {
            ...(data.labels || {}),
            [LogFlag.REF_TYPE]: DomainType.ANALYSIS_NODE,
            ...pickRecord(data, [
                'analysisId',
                'nodeId',
                'code',
                'status',
            ]),
        };

        const keys = Object.keys(labelsRaw);

        for (const key of keys) {
            if (typeof labelsRaw[key] === 'string') {
                labels[key] = labelsRaw[key];
            }
        }

        const entity : Log = {
            time: new Date().toISOString(),
            level: data.level as LogLevel,
            channel: LogChannel.HTTP,
            service: 'hub-server-core',
            message: data.message,
            labels,
        };

        if (this.telemetryClient) {
            await this.telemetryClient.log.create(entity);
        }

        return { data: entity, meta: {} };
    }

    @DDelete('', [ForceLoggedInMiddleware])
    @DStatus(202)
    async drop(
        @DContext() event: IAppEvent,
    ) {
        const actor = buildActorContext(event);
        const query = await decodeQuery(useRequestQuery(event), {
            schema: analysisNodeLogSchema,
            parameters: ['filters'],
            actor,
        });

        const filtersNormalized = collectRootFilterValues(query);

        if (!filtersNormalized.analysisId || !filtersNormalized.nodeId) {
            throw new BadRequestError('The filters nodeId and analysisId must be defined.');
        }

        await this.accessService.assertAnalysisNodeLogAccess(
            filtersNormalized.analysisId,
            filtersNormalized.nodeId,
            actor,
            LogAccessIntent.DELETE,
        );

        const filters : FiltersBuildInput<Log> = {
            labels: {
                [LogFlag.REF_TYPE]: DomainType.ANALYSIS_NODE,
                analysisId: filtersNormalized.analysisId,
                nodeId: filtersNormalized.nodeId,
            },
            time: `${((BigInt(Math.floor(Date.now() / 1000) - (60 * 60 * 24 * 31 * 12 * 10))) * 1_000_000n).toString()}`,
        };

        if (this.telemetryClient) {
            await this.telemetryClient.log.deleteMany({ filters });
        }

        return null;
    }
}
