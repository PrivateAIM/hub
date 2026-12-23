/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { AnalysisEvent } from '@privateaim/core-kit';
import type { ActorContext } from '@privateaim/server-kit';
import type { EntityRepositoryFindManyResult } from 'repoly';
import type { IEventAPI } from '@privateaim/telemetry-kit';
import type { IAnalysisRepository } from '../analysis/types.ts';
import type { IAnalysisBucketRepository } from '../analysis-bucket/types.ts';
import type { IAnalysisNodeRepository } from '../analysis-node/types.ts';
import type { INodeRepository } from '../node/types.ts';
import type { IAnalysisBucketAccess } from '../../services/analysis-bucket-access/types.ts';
import type { IAnalysisReachService } from '../../services/analysis-reach/types.ts';

export type AnalysisEventServiceContext = {
    analysisRepository: IAnalysisRepository;
    analysisBucketRepository: Pick<IAnalysisBucketRepository, 'findManyBy'>;
    /**
     * Resolve the node an analysis-node event is about (`target`).
     */
    analysisNodeRepository: Pick<IAnalysisNodeRepository, 'findManyBy'>;
    nodeRepository: Pick<INodeRepository, 'findOneById'>;
    bucketAccess: Pick<IAnalysisBucketAccess, 'canRead'>;
    reach: IAnalysisReachService;
    /**
     * server-telemetry's event API, called with server-core's own
     * credentials. Without it (no `TELEMETRY_URL`) the list is empty.
     */
    eventAPI?: Pick<IEventAPI, 'getMany'>;
};

/**
 * The events of one analysis for its participants (#2173). server-telemetry
 * cannot tell callers apart, so this service is the only gate.
 */
export interface IAnalysisEventService {
    /**
     * The events referencing the analysis, newest first by default, each
     * reduced to the fields an {@link AnalysisEvent} carries. Events of a
     * bucket file show only when the actor may read that bucket's files, so a
     * page may come back short while `meta.total` stays the count of the
     * analysis' events.
     *
     * Throws `BadRequestError` for a non-UUID id, a permission error without
     * an analysis read permission and `EntityNotFoundError` for an analysis
     * that is unknown or out of reach.
     */
    getMany(
        analysisId: string,
        query: Record<string, any>,
        actor: ActorContext,
    ): Promise<EntityRepositoryFindManyResult<AnalysisEvent>>;
}
