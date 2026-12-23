/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import {
    Query,
    and,
    eq,
} from '@rapiq/core';
import type {
    AnalysisBucket,
    AnalysisEvent,
    AnalysisEventDiff,
    AnalysisEventTarget,
} from '@privateaim/core-kit';
import { ANALYSIS_EVENT_DIFF_KEYS, DomainType } from '@privateaim/core-kit';
import { isObject } from '@privateaim/kit';
import { BadRequestError, EntityNotFoundError } from '@privateaim/errors';
import type { ActorContext } from '@privateaim/server-kit';
import type { EntityRepositoryFindManyResult } from 'repoly';
import type { Event } from '@privateaim/telemetry-kit';
import { appendQueryConditions } from '@authup/access';
import { z } from 'zod';
import { decodeQuery } from '../../query/index.ts';
import type { AnalysisReachTarget } from '../../services/analysis-reach/types.ts';
import { analysisEventSchema } from './schema.ts';
import type { AnalysisEventServiceContext, IAnalysisEventService } from './types.ts';

const REACH_TARGET: AnalysisReachTarget = { analysisPath: '', analysisIdAttributeName: 'id' };

/**
 * Participants read what happened to an analysis without `event_read`
 * (#2173):
 *
 * - **Who**: whoever reads the analysis (`AnalysisReachService`, the
 *   analysis read one-of), a node whose approval is still pending included.
 *   Out of reach answers 404, like the analysis read.
 * - **Which events**: every event referencing the analysis (its own, its
 *   nodes', buckets' and bucket files'). A bucket file's event shows only
 *   when the actor may read that bucket's files (`IAnalysisBucketAccess`,
 *   the rule of the bucket-file read), since it names the file.
 * - **Which fields**: those of {@link AnalysisEvent}; the request path, IP
 *   address and user agent, the actor id and every `data` key but the
 *   allow-listed diff stay behind `event_read`.
 */
export class AnalysisEventService implements IAnalysisEventService {
    protected analysisRepository: AnalysisEventServiceContext['analysisRepository'];

    protected analysisBucketRepository: AnalysisEventServiceContext['analysisBucketRepository'];

    protected analysisNodeRepository: AnalysisEventServiceContext['analysisNodeRepository'];

    protected nodeRepository: AnalysisEventServiceContext['nodeRepository'];

    protected bucketAccess: AnalysisEventServiceContext['bucketAccess'];

    protected reach: AnalysisEventServiceContext['reach'];

    protected eventAPI: AnalysisEventServiceContext['eventAPI'];

    constructor(ctx: AnalysisEventServiceContext) {
        this.analysisRepository = ctx.analysisRepository;
        this.analysisBucketRepository = ctx.analysisBucketRepository;
        this.analysisNodeRepository = ctx.analysisNodeRepository;
        this.nodeRepository = ctx.nodeRepository;
        this.bucketAccess = ctx.bucketAccess;
        this.reach = ctx.reach;
        this.eventAPI = ctx.eventAPI;
    }

    async getMany(
        analysisId: string,
        query: Record<string, any>,
        actor: ActorContext,
    ): Promise<EntityRepositoryFindManyResult<AnalysisEvent>> {
        // On postgres a non-UUID compared against a `uuid` column is a driver
        // error (a 500), not "not found".
        if (!z.uuid().safeParse(analysisId).success) {
            throw new BadRequestError('The analysis id must be a UUID.');
        }

        const decoded = await decodeQuery(query, {
            schema: analysisEventSchema,
            parameters: ['sorts', 'pagination'],
            actor,
        });

        const reach = await this.reach.resolve(actor, REACH_TARGET);
        const { data: analyses } = await this.reach.findMany(
            this.analysisRepository,
            appendQueryConditions(new Query({}), eq('id', analysisId)),
            reach,
        );

        if (analyses.length === 0) {
            throw new EntityNotFoundError({ entity: 'analysis' });
        }

        const { limit, offset } = decoded.pagination;

        if (!this.eventAPI) {
            return {
                data: [],
                meta: {
                    total: 0, 
                    limit, 
                    offset, 
                }, 
            };
        }

        const [sort] = decoded.sorts.value;

        // server-core's own credentials: the store cannot tell callers apart.
        const { data: events, meta } = await this.eventAPI.getMany({
            filters: and(
                eq('references.refType', DomainType.ANALYSIS),
                eq('references.refId', analysisId),
            ),
            relations: { references: true },
            sorts: { createdAt: sort?.operator ?? 'DESC' },
            pagination: { limit, offset },
        });

        const hasBucketEvents = events.some((event) => isBucketEvent(event) || isFileEvent(event));
        const buckets = hasBucketEvents ?
            await this.analysisBucketRepository.findManyBy({ analysisId }) :
            [];

        const readable = await this.createBucketFileGate(buckets, events, actor);
        const visible = events.filter((event) => readable(event));
        const resolveTarget = await this.createTargetResolver(analysisId, buckets, visible);

        return {
            data: visible.map((event) => toAnalysisEvent(event, resolveTarget(event))),
            meta: {
                total: meta.total,
                limit: meta.limit ?? limit,
                offset: meta.offset ?? offset,
            },
        };
    }

    /**
     * Decides which events of the page the actor sees: a bucket file's
     * event only when its bucket belongs to the analysis and the actor may
     * read that bucket's files. An event naming no bucket, or a bucket that
     * no longer exists, is left out: its bucket type, which the rule needs,
     * is unknown.
     */
    protected async createBucketFileGate(
        buckets: AnalysisBucket[],
        events: Event[],
        actor: ActorContext,
    ): Promise<(event: Event) => boolean> {
        const hasFileEvents = events.some(isFileEvent);

        if (!hasFileEvents) {
            return () => true;
        }

        const readable = new Set<string>();

        for (const bucket of buckets) {
            if (await this.bucketAccess.canRead(actor, bucket)) {
                readable.add(bucket.id);
            }
        }

        return (event) => {
            if (!isFileEvent(event)) {
                return true;
            }

            const bucketId = readBucketId(event);

            return !!bucketId && readable.has(bucketId);
        };
    }

    /**
     * Names what each event of the page is about (`target`): the node of an
     * analysis-node event, the bucket type of a bucket or bucket-file event.
     * The analysis nodes are read once per page, and only when the page
     * holds an analysis-node event; their nodes once each.
     */
    protected async createTargetResolver(
        analysisId: string,
        buckets: AnalysisBucket[],
        events: Event[],
    ): Promise<(event: Event) => AnalysisEventTarget | undefined> {
        const bucketTypes = new Map(buckets.map((bucket) => [bucket.id, bucket.type]));
        const nodes = new Map<string, { id: string, name: string }>();

        const hasNodeEvents = events.some((event) => event.refType === DomainType.ANALYSIS_NODE);

        if (hasNodeEvents) {
            const analysisNodes = await this.analysisNodeRepository.findManyBy({ analysisId });
            const names = new Map<string, string>();

            for (const nodeId of new Set(analysisNodes.map((analysisNode) => analysisNode.nodeId))) {
                const node = await this.nodeRepository.findOneById(nodeId);

                if (node) {
                    names.set(node.id, node.name);
                }
            }

            for (const analysisNode of analysisNodes) {
                const name = names.get(analysisNode.nodeId);

                if (name) {
                    nodes.set(analysisNode.id, { id: analysisNode.nodeId, name });
                }
            }
        }

        return (event) => {
            if (event.refType === DomainType.ANALYSIS_NODE && event.refId) {
                const node = nodes.get(event.refId);

                return node ? { nodeId: node.id, nodeName: node.name } : undefined;
            }

            const bucketId = isBucketEvent(event) ? event.refId : readBucketId(event);
            const bucketType = bucketId ? bucketTypes.get(bucketId) : undefined;

            return bucketType ? { bucketType } : undefined;
        };
    }
}

function isFileEvent(event: Event): boolean {
    return event.refType === DomainType.ANALYSIS_BUCKET_FILE;
}

function isBucketEvent(event: Event): boolean {
    return event.refType === DomainType.ANALYSIS_BUCKET;
}

/**
 * The bucket a bucket-file event's references name.
 */
function readBucketId(event: Event): string | undefined {
    return (event.references ?? [])
        .find((reference) => reference.refType === DomainType.ANALYSIS_BUCKET)?.refId ?? undefined;
}

/**
 * A field-by-field copy: never spread the stored event, whose request and
 * `data` fields must not pass.
 */
function toAnalysisEvent(event: Event, target?: AnalysisEventTarget): AnalysisEvent {
    const output: AnalysisEvent = {
        id: event.id,
        scope: event.scope,
        name: event.name,
        refType: event.refType,
        refId: event.refId ?? null,
        actorType: event.actorType ?? null,
        actorName: event.actorName ?? null,
        data: {},
        createdAt: event.createdAt,
    };

    const diff = pickDiff(isObject(event.data) ? event.data.diff : undefined);

    if (diff) {
        output.data.diff = diff;
    }

    if (target) {
        output.target = target;
    }

    return output;
}

function pickDiff(input: unknown): AnalysisEventDiff | undefined {
    if (!isObject(input)) {
        return undefined;
    }

    const output: AnalysisEventDiff = {};
    let found = false;

    for (const key of ANALYSIS_EVENT_DIFF_KEYS) {
        const entry = input[key];

        if (!isObject(entry) || !('next' in entry)) {
            continue;
        }

        output[key] = { next: entry.next, previous: entry.previous };
        found = true;
    }

    return found ? output : undefined;
}
