/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { randomUUID } from 'node:crypto';
import { PermissionError } from '@authup/access';
import type {
    Analysis,
    AnalysisBucket,
    AnalysisNode,
    Node,
} from '@privateaim/core-kit';
import {
    AnalysisBucketType,
    AnalysisNodeApprovalStatus,
    DomainType,
} from '@privateaim/core-kit';
import { BadRequestError, EntityNotFoundError } from '@privateaim/errors';
import { PermissionName } from '@privateaim/kit';
import {
    FakeEntityRepository,
    createDenyAllActor,
    createScopedActor,
} from '@privateaim/server-test-kit';
import type { Event } from '@privateaim/telemetry-kit';
import { createFakeClient } from '@privateaim/telemetry-kit/testing';
import type { FakeClient } from '@privateaim/telemetry-kit/testing';
import {
    beforeEach,
    describe,
    expect,
    it,
} from 'vitest';
import { AnalysisEventService } from '../../../../../src/core/entities/analysis-event/index.ts';
import { AnalysisBucketAccess } from '../../../../../src/core/services/analysis-bucket-access/index.ts';
import { AnalysisReachService } from '../../../../../src/core/services/analysis-reach/index.ts';
import { FakeAnalysisRepository } from '../analysis/fake-repository.ts';
import { FakeAnalysisNodeRepository } from '../analysis-node/fake-repository.ts';
import { FakeNodeRepository } from '../node/fake-repository.ts';

const OWNER_REALM = 'realm-owner';
const NODE_REALM = 'realm-node';
const OTHER_REALM = 'realm-other';

/** The fields `GET /analyses/:id/events` may answer with, and nothing else. */
const ANALYSIS_EVENT_KEYS = [
    'actorName',
    'actorType',
    'createdAt',
    'data',
    'id',
    'name',
    'refId',
    'refType',
    'scope',
];

function createEvent(input: Partial<Event>): Event {
    return {
        id: randomUUID(),
        scope: 'entity',
        name: 'created',
        refType: DomainType.ANALYSIS,
        refId: randomUUID(),
        data: {},
        expiring: true,
        requestPath: '/analyses',
        requestMethod: 'POST',
        requestIpAddress: '203.0.113.7',
        requestUserAgent: 'secret-agent/1.0',
        actorType: 'user',
        actorId: randomUUID(),
        actorName: 'alice',
        realmId: OWNER_REALM,
        expiresAt: null,
        createdAt: '2026-12-01T00:00:00.000Z',
        updatedAt: '2026-12-01T00:00:00.000Z',
        references: [],
        ...input,
    };
}

describe('AnalysisEventService', () => {
    let analysisRepository: FakeAnalysisRepository;
    let analysisNodeRepository: FakeAnalysisNodeRepository;
    let analysisBucketRepository: FakeEntityRepository<AnalysisBucket>;
    let nodeRepository: FakeNodeRepository;
    let analysis: Analysis;
    let buckets: Record<AnalysisBucketType, AnalysisBucket>;
    let events: Event[];
    let telemetry: FakeClient;
    let service: AnalysisEventService;

    beforeEach(() => {
        analysisRepository = new FakeAnalysisRepository();
        analysisNodeRepository = new FakeAnalysisNodeRepository();
        analysisBucketRepository = new FakeEntityRepository<AnalysisBucket>();
        nodeRepository = new FakeNodeRepository();

        analysis = {
            id: randomUUID(),
            realmId: OWNER_REALM,
        } as Analysis;
        analysisRepository.seed(analysis);

        buckets = {} as Record<AnalysisBucketType, AnalysisBucket>;

        for (const type of Object.values(AnalysisBucketType)) {
            buckets[type] = {
                id: randomUUID(),
                type,
                bucketId: randomUUID(),
                analysisId: analysis.id,
                realmId: OWNER_REALM,
            } as AnalysisBucket;

            analysisBucketRepository.seed(buckets[type]);
        }

        events = [];

        telemetry = createFakeClient({
            handlers: {
                'GET /events': () => ({
                    data: events,
                    meta: {
                        total: events.length, 
                        limit: 50, 
                        offset: 0, 
                    }, 
                }), 
            }, 
        });

        const reach = new AnalysisReachService({
            analysisNodeRepository,
            analysisRepository,
            nodeRepository,
        });

        service = new AnalysisEventService({
            analysisRepository,
            analysisBucketRepository,
            analysisNodeRepository,
            nodeRepository,
            bucketAccess: new AnalysisBucketAccess({
                reach,
                analysisRepository,
                analysisNodeRepository,
            }),
            reach,
            eventAPI: telemetry.event,
        });
    });

    function seedAnalysisNode(approvalStatus: AnalysisNodeApprovalStatus | null, nodeName?: string) {
        const node = {
            id: randomUUID(),
            name: nodeName ?? `node-${randomUUID().slice(0, 8)}`,
            realmId: NODE_REALM,
        } as Node;

        nodeRepository.seed(node);

        const analysisNode = {
            id: randomUUID(),
            analysisId: analysis.id,
            nodeId: node.id,
            nodeRealmId: NODE_REALM,
            analysisRealmId: OWNER_REALM,
            approvalStatus,
        } as AnalysisNode;

        analysisNodeRepository.seed(analysisNode);

        return { node, analysisNode };
    }

    /** A user of the node's realm, with an `own` analysis read grant and no `event_read`. */
    function createNodeActor(holdsResultRead = true) {
        const actor = createScopedActor({ realmId: NODE_REALM, realmScope: 'own' });

        actor.permissionEvaluator.setBehavior(({ method, ctx }) => {
            const names = Array.isArray(ctx.name) ? ctx.name : [ctx.name];

            if (names.includes(PermissionName.EVENT_READ) || names.includes(PermissionName.EVENT_DELETE)) {
                throw PermissionError.deniedAll(names);
            }

            if (
                !holdsResultRead &&
                method === 'preEvaluateOneOf' &&
                names.length === 1 &&
                names[0] === PermissionName.ANALYSIS_RESULT_READ
            ) {
                throw PermissionError.deniedAll(names);
            }
        });

        return actor;
    }

    function createFileEvent(bucket: AnalysisBucket | undefined) {
        return createEvent({
            refType: DomainType.ANALYSIS_BUCKET_FILE,
            name: 'created',
            references: bucket ?
                [
                    {
                        id: randomUUID(), 
                        eventId: 'e', 
                        refType: DomainType.ANALYSIS, 
                        refId: analysis.id,
                    },
                    {
                        id: randomUUID(), 
                        eventId: 'e', 
                        refType: DomainType.ANALYSIS_BUCKET, 
                        refId: bucket.id,
                    },
                ] :
                [{
                    id: randomUUID(), 
                    eventId: 'e', 
                    refType: DomainType.ANALYSIS, 
                    refId: analysis.id,
                }],
        });
    }

    it('should let a pending participant read the events', async () => {
        seedAnalysisNode(null);
        events = [createEvent({ refId: analysis.id })];

        const { data, meta } = await service.getMany(analysis.id, {}, createNodeActor());

        expect(data.map((event) => event.id)).toEqual([events[0].id]);
        expect(meta.total).toBe(1);
    });

    it('should ask the store for the events referencing the analysis', async () => {
        seedAnalysisNode(null);

        await service.getMany(analysis.id, { sort: 'createdAt', page: { limit: 10, offset: 20 } }, createNodeActor());

        expect(telemetry.requests).toHaveLength(1);

        const url = decodeURIComponent(telemetry.requests[0].url);

        expect(url).toContain('references.refType');
        expect(url).toContain(DomainType.ANALYSIS);
        expect(url).toContain('references.refId');
        expect(url).toContain(analysis.id);
        expect(url).toContain('include=references');
        expect(url).toContain('page[limit]=10');
        expect(url).toContain('page[offset]=20');
        expect(url).toMatch(/sort=\+?createdAt/);
        expect(url).not.toContain('-createdAt');
    });

    it('should answer 404 to a non-participant', async () => {
        seedAnalysisNode(null);

        const actor = createScopedActor({ realmId: OTHER_REALM, realmScope: 'own' });

        await expect(service.getMany(analysis.id, {}, actor)).rejects.toThrow(EntityNotFoundError);
        expect(telemetry.requests).toHaveLength(0);
    });

    it('should refuse an actor without an analysis read permission', async () => {
        await expect(service.getMany(analysis.id, {}, createDenyAllActor())).rejects.toThrow(PermissionError);
        expect(telemetry.requests).toHaveLength(0);
    });

    it('should refuse a malformed analysis id', async () => {
        await expect(service.getMany('not-a-uuid', {}, createNodeActor())).rejects.toThrow(BadRequestError);
    });

    it('should pass only the reduced fields and the allow-listed diff keys', async () => {
        seedAnalysisNode(null);
        events = [createEvent({
            refType: DomainType.ANALYSIS_NODE,
            name: 'updated',
            data: {
                diff: {
                    approvalStatus: { next: AnalysisNodeApprovalStatus.APPROVED, previous: null },
                    comment: { next: 'internal note', previous: null },
                    nodeRealmId: { next: OTHER_REALM, previous: NODE_REALM },
                },
                error: 'stack trace',
            },
        })];

        const { data: [event] } = await service.getMany(analysis.id, {}, createNodeActor());

        expect(Object.keys(event).sort()).toEqual(ANALYSIS_EVENT_KEYS);
        expect(event.data).toEqual({ diff: { approvalStatus: { next: AnalysisNodeApprovalStatus.APPROVED, previous: null } } });

        const serialized = JSON.stringify(event);

        expect(serialized).not.toContain('203.0.113.7');
        expect(serialized).not.toContain('secret-agent');
        expect(serialized).not.toContain('/analyses');
        expect(serialized).not.toContain('internal note');
        expect(serialized).not.toContain('stack trace');
        expect(serialized).not.toContain(events[0].actorId);
    });

    it('should show bucket events to every participant and file events only of readable buckets', async () => {
        seedAnalysisNode(null);

        const resultBucketEvent = createEvent({ refType: DomainType.ANALYSIS_BUCKET, refId: buckets.RESULT.id });
        const codeFile = createFileEvent(buckets.CODE);
        const tempFile = createFileEvent(buckets.TEMP);
        const resultFile = createFileEvent(buckets.RESULT);
        const unknownBucketFile = createFileEvent({ ...buckets.CODE, id: randomUUID() });
        const noBucketFile = createFileEvent(undefined);

        events = [resultBucketEvent, codeFile, tempFile, resultFile, unknownBucketFile, noBucketFile];

        const { data, meta } = await service.getMany(analysis.id, {}, createNodeActor());

        // a pending node reads the code bucket's files, not the temp or result ones
        expect(data.map((event) => event.id)).toEqual([resultBucketEvent.id, codeFile.id]);
        // the store's count: the page may come back short
        expect(meta.total).toBe(6);
    });

    it('should show the result files to an approved node holding analysis_result_read', async () => {
        seedAnalysisNode(AnalysisNodeApprovalStatus.APPROVED);

        const resultFile = createFileEvent(buckets.RESULT);
        const tempFile = createFileEvent(buckets.TEMP);

        events = [resultFile, tempFile];

        const withResultRead = await service.getMany(analysis.id, {}, createNodeActor());

        expect(withResultRead.data.map((event) => event.id)).toEqual([resultFile.id, tempFile.id]);

        const withoutResultRead = await service.getMany(analysis.id, {}, createNodeActor(false));

        expect(withoutResultRead.data.map((event) => event.id)).toEqual([tempFile.id]);
    });

    it('should name the node or bucket type an event is about', async () => {
        const first = seedAnalysisNode(AnalysisNodeApprovalStatus.APPROVED, 'node-a');
        const second = seedAnalysisNode(null, 'node-b');

        const approval = (analysisNode: AnalysisNode) => createEvent({
            refType: DomainType.ANALYSIS_NODE,
            refId: analysisNode.id,
            name: 'updated',
            data: { diff: { approvalStatus: { next: AnalysisNodeApprovalStatus.APPROVED, previous: null } } },
        });

        const bucketEvent = createEvent({ refType: DomainType.ANALYSIS_BUCKET, refId: buckets.CODE.id });
        const codeFile = createFileEvent(buckets.CODE);
        const removedNode = createEvent({
            refType: DomainType.ANALYSIS_NODE, 
            refId: randomUUID(), 
            name: 'deleted', 
        });

        events = [approval(first.analysisNode), approval(second.analysisNode), bucketEvent, codeFile, removedNode];

        const { data } = await service.getMany(analysis.id, {}, createNodeActor());

        expect(data.map((event) => event.target)).toEqual([
            { nodeId: first.node.id, nodeName: 'node-a' },
            { nodeId: second.node.id, nodeName: 'node-b' },
            { bucketType: AnalysisBucketType.CODE },
            { bucketType: AnalysisBucketType.CODE },
            undefined,
        ]);
    });

    it('should list nothing without a telemetry service', async () => {
        seedAnalysisNode(null);

        const reach = new AnalysisReachService({
            analysisNodeRepository,
            analysisRepository,
            nodeRepository: new FakeNodeRepository(),
        });
        const unconfigured = new AnalysisEventService({
            analysisRepository,
            analysisBucketRepository,
            analysisNodeRepository,
            nodeRepository,
            bucketAccess: new AnalysisBucketAccess({
                reach, 
                analysisRepository, 
                analysisNodeRepository, 
            }),
            reach,
        });

        await expect(unconfigured.getMany(analysis.id, {}, createNodeActor())).resolves.toMatchObject({ data: [], meta: { total: 0 } });
    });
});
