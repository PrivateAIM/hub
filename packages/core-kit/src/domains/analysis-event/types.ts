/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { AnalysisBucketType } from '../analysis-bucket';
import type { ANALYSIS_EVENT_DIFF_KEYS } from './constants';

export type AnalysisEventDiffKey = typeof ANALYSIS_EVENT_DIFF_KEYS[number];

export type AnalysisEventDiff = {
    [K in AnalysisEventDiffKey]?: {
        next: unknown,
        previous?: unknown
    }
};

/**
 * What an event is about, beyond `refType` and `refId`: the node of an
 * analysis-node event, the bucket type of a bucket or bucket-file event.
 * Unset when the record is gone (a removed node or bucket).
 */
export type AnalysisEventTarget = {
    nodeId?: string,
    nodeName?: string,
    bucketType?: `${AnalysisBucketType}`,
};

/**
 * An event of an analysis, its nodes, buckets or bucket files, as
 * `GET /analyses/:id/events` shows it to the analysis' participants: a
 * reduced telemetry event. The request path, method, IP address and user
 * agent, the actor id and every other `data` key stay behind `event_read`.
 */
export type AnalysisEvent = {
    id: string,

    /**
     * The producing subsystem (telemetry-kit's `EventScope`).
     */
    scope: string,

    /**
     * eg. created, updated, deleted
     */
    name: string,

    /**
     * eg. analysis, analysisNode, analysisBucket, analysisBucketFile
     */
    refType: string,

    refId: string | null,

    actorType: string | null,

    actorName: string | null,

    data: {
        diff?: AnalysisEventDiff
    },

    target?: AnalysisEventTarget,

    createdAt: string,
};
