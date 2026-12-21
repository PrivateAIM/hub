/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { randomUUID } from 'node:crypto';
import { ClientAuthMethod } from '@authup/core-kit';
import { Client as AuthupClient } from '@authup/core-http-kit';
import type {
    Analysis,
    AnalysisBucket,
    Node,
} from '@privateaim/core-kit';
import { AnalysisBucketType, DomainType } from '@privateaim/core-kit';
import { PermissionName } from '@privateaim/kit';
import {
    createAdminAccessToken,
    createClientAccessToken,
    createRestrictedAccessToken,
} from '@privateaim/server-test-kit';
import type { Event } from '@privateaim/telemetry-kit';
import {
    afterAll,
    beforeAll,
    beforeEach,
    describe,
    expect,
    it,
} from 'vitest';
import { AnalysisBucketEntity, AnalysisNodeEntity, NodeEntity } from '../../../src/adapters/database/entities/index.ts';
import { createTestApplication } from '../../app';
import { createTestNode, createTestProject } from '../../utils/domains';

/**
 * `GET /analyses/:id/events` forwards to the telemetry event store under
 * server-core's own credentials (faked here), so the analysis reach and the
 * field reduction of server-core are the only gates.
 */
describe('analysis events', () => {
    const telemetryRequests: string[] = [];
    let events: Event[] = [];

    const suite = createTestApplication({
        telemetryHandlers: {
            'GET /events': (req) => {
                telemetryRequests.push(req.url);

                return {
                    data: events,
                    meta: {
                        total: events.length, 
                        limit: 50, 
                        offset: 0, 
                    }, 
                };
            },
        },
    });

    let baseURL: string;
    let adminToken: string;

    let analysis: Analysis;
    let buckets: Record<AnalysisBucketType, AnalysisBucket>;
    let assignedNodeToken: string;
    let unassignedNodeToken: string;

    /**
     * A node bound to its own Authup client, which holds ANALYSIS_READ at
     * `realm_scope: none` (as the node-client sync grants it) and no
     * `event_read`: it reaches the analysis by its binding alone.
     */
    async function createNodeWithToken(): Promise<[Node, string]> {
        const { name, externalName } = createTestNode();
        const { data: entity } = await suite.client.node.create({ name, externalName });

        const authup = new AuthupClient({ baseURL: process.env.AUTHUP_URL });

        authup.setAuthorizationHeader({ type: 'Bearer', token: adminToken });

        const secret = randomUUID();
        const { data: client } = await authup.client.create({
            name: entity.id,
            realmId: entity.realmId,
            authMethod: ClientAuthMethod.SECRET,
            secret,
        });

        const { data: permissions } = await authup.permission.getMany({ filters: { name: PermissionName.ANALYSIS_READ } });
        const permission = permissions.find((item) => !item.realmId) ?? permissions[0];

        await authup.clientPermission.create({
            clientId: client.id,
            permissionId: permission.id,
            realmScope: 'none',
        });

        await suite.dataSource.getRepository(NodeEntity).save({ ...entity, clientId: client.id });

        return [entity, await createClientAccessToken(client.id, secret, entity.realmId)];
    }

    function createEvent(input: Partial<Event>): Event {
        return {
            id: randomUUID(),
            scope: 'entity',
            name: 'created',
            refType: DomainType.ANALYSIS,
            refId: analysis.id,
            data: {},
            expiring: true,
            requestPath: '/analyses/secret-path',
            requestMethod: 'POST',
            requestIpAddress: '203.0.113.7',
            requestUserAgent: 'secret-agent/1.0',
            actorType: 'user',
            actorId: randomUUID(),
            actorName: 'alice',
            realmId: analysis.realmId,
            expiresAt: null,
            createdAt: '2026-12-01T00:00:00.000Z',
            updatedAt: '2026-12-01T00:00:00.000Z',
            references: [],
            ...input,
        };
    }

    function createFileEvent(bucket: AnalysisBucket): Event {
        return createEvent({
            refType: DomainType.ANALYSIS_BUCKET_FILE,
            refId: randomUUID(),
            references: [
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
            ],
        });
    }

    const request = async (path: string, token: string) => {
        const response = await fetch(`${baseURL}${path}`, { headers: { authorization: `Bearer ${token}` } });

        return { status: response.status, body: await response.json() };
    };

    beforeAll(async () => {
        await suite.setup();
        baseURL = suite.client.getBaseURL().replace(/\/+$/, '');
        adminToken = await createAdminAccessToken();

        const { data: project } = await suite.client.project.create(createTestProject());
        const { data: analysisRecord } = await suite.client.analysis.create({ projectId: project.id });

        analysis = analysisRecord;

        const [assignedNode, assignedToken] = await createNodeWithToken();

        assignedNodeToken = assignedToken;
        [, unassignedNodeToken] = await createNodeWithToken();

        await suite.client.projectNode.create({ nodeId: assignedNode.id, projectId: project.id });

        const { data: analysisNode } = await suite.client.analysisNode.create({ analysisId: analysis.id, nodeId: assignedNode.id });

        // approval stays pending, also where SKIP_ANALYSIS_APPROVAL approves on creation (CI)
        await suite.dataSource.getRepository(AnalysisNodeEntity).save({ id: analysisNode.id, approvalStatus: null });

        const bucketRepository = suite.dataSource.getRepository(AnalysisBucketEntity);

        buckets = {} as Record<AnalysisBucketType, AnalysisBucket>;

        for (const type of Object.values(AnalysisBucketType)) {
            buckets[type] = await bucketRepository.findOneBy({ analysisId: analysis.id, type }) ??
                await bucketRepository.save({
                    type,
                    bucketId: randomUUID(),
                    analysisId: analysis.id,
                    realmId: analysis.realmId,
                });
        }
    });

    beforeEach(() => {
        telemetryRequests.length = 0;
        events = [];
    });

    afterAll(async () => {
        await suite.teardown();
    });

    it('should let a pending node read the events without event_read', async () => {
        events = [createEvent({})];

        const { status, body } = await request(`/analyses/${analysis.id}/events`, assignedNodeToken);

        expect(status).toBe(200);
        expect(body.data.map((event: Event) => event.id)).toEqual([events[0].id]);
        expect(body.meta.total).toBe(1);
        expect(body.meta.schema).toBeDefined();

        expect(telemetryRequests).toHaveLength(1);

        const url = decodeURIComponent(telemetryRequests[0]);

        expect(url).toContain('references.refId');
        expect(url).toContain(analysis.id);
    });

    it('should never answer with the request, the actor id or other diff keys', async () => {
        events = [createEvent({
            refType: DomainType.ANALYSIS_NODE,
            name: 'updated',
            data: {
                diff: {
                    approvalStatus: { next: 'approved', previous: null },
                    comment: { next: 'internal note', previous: null },
                },
                error: 'stack trace',
            },
        })];

        const { status, body } = await request(`/analyses/${analysis.id}/events`, assignedNodeToken);

        expect(status).toBe(200);
        expect(Object.keys(body.data[0]).sort()).toEqual([
            'actorName',
            'actorType',
            'createdAt',
            'data',
            'id',
            'name',
            'refId',
            'refType',
            'scope',
        ]);
        expect(body.data[0].data).toEqual({ diff: { approvalStatus: { next: 'approved', previous: null } } });

        const serialized = JSON.stringify(body);

        for (const secret of ['203.0.113.7', 'secret-agent', 'secret-path', 'internal note', 'stack trace', events[0].actorId]) {
            expect(serialized).not.toContain(secret);
        }
    });

    it('should leave out the file events of buckets the caller cannot read', async () => {
        const bucketEvent = createEvent({ refType: DomainType.ANALYSIS_BUCKET, refId: buckets.RESULT.id });
        const codeFile = createFileEvent(buckets.CODE);
        const resultFile = createFileEvent(buckets.RESULT);
        const tempFile = createFileEvent(buckets.TEMP);

        events = [bucketEvent, codeFile, resultFile, tempFile];

        const { status, body } = await request(`/analyses/${analysis.id}/events`, assignedNodeToken);

        expect(status).toBe(200);
        expect(body.data.map((event: Event) => event.id)).toEqual([bucketEvent.id, codeFile.id]);

        // The admin's grant reaches the temp bucket, the result bucket needs
        // ANALYSIS_RESULT_READ, which this suite's Authup does not provision.
        const admin = await suite.client.analysis.getEvents(analysis.id);

        expect(admin.data.map((event) => event.id)).toEqual([bucketEvent.id, codeFile.id, tempFile.id]);
    });

    it('should answer 404 to a node not taking part in the analysis', async () => {
        const { status } = await request(`/analyses/${analysis.id}/events`, unassignedNodeToken);

        expect(status).toBe(404);
        expect(telemetryRequests).toHaveLength(0);
    });

    it('should answer 403 without an analysis read permission', async () => {
        const { status } = await request(`/analyses/${analysis.id}/events`, await createRestrictedAccessToken());

        expect(status).toBe(403);
        expect(telemetryRequests).toHaveLength(0);
    });

    it('should answer 400 to a malformed id', async () => {
        const { status } = await request('/analyses/not-a-uuid/events', adminToken);

        expect(status).toBe(400);
    });
});
