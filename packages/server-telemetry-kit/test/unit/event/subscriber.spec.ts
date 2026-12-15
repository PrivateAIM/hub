/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { EntityEventHandleOptions } from '@privateaim/server-kit';
import { DomainType } from '@privateaim/telemetry-kit';
import { 
    beforeEach, 
    describe, 
    expect, 
    it, 
} from 'vitest';
import { EntityEventHandler } from '../../../src/core';
import { FakeEventPublisher } from './fake-dispatcher.ts';

function buildContext(overrides: Partial<EntityEventHandleOptions> = {}): EntityEventHandleOptions {
    return {
        metadata: {
            refType: 'analysis',
            refId: 'analysis-1',
            event: 'updated',
            ...(overrides.metadata || {}),
        },
        data: { id: 'analysis-1', ...(overrides.data || {}) },
        dataPrevious: overrides.dataPrevious,
        destinations: [],
    } as EntityEventHandleOptions;
}

function entityMetadata(refType: string, refId: string, event: string): EntityEventHandleOptions['metadata'] {
    return {
        refType,
        refId,
        event,
    } as EntityEventHandleOptions['metadata'];
}

describe('core/event (EntityEventHandler)', () => {
    let publisher: FakeEventPublisher;
    let handler: EntityEventHandler;

    beforeEach(() => {
        publisher = new FakeEventPublisher();
        handler = new EntityEventHandler({ eventComponentDispatcher: publisher });
    });

    it('should not publish an event for the event domain itself', async () => {
        await handler.handle(buildContext({ metadata: { refType: DomainType.EVENT, event: 'created' } }));

        expect(publisher.created).toHaveLength(0);
    });

    it('should carry the audit metadata onto the event record', async () => {
        await handler.handle(buildContext({
            metadata: {
                refType: 'analysis',
                refId: 'analysis-1',
                event: 'created',
                actorId: 'actor-1',
                actorType: 'user',
                actorName: 'admin',
                requestPath: '/analyses',
                requestMethod: 'POST',
                requestIpAddress: '10.0.0.1',
                requestUserAgent: 'vitest',
            },
        }));

        // These keys are compiler-blind at the producing end (buildActorContext
        // fills a Partial<EntityEventMetadata>), so pin every one of them: a
        // one-sided rename would silently drop the whole audit trail.
        expect(publisher.last).toMatchObject({
            refType: 'analysis',
            refId: 'analysis-1',
            scope: 'entity',
            name: 'created',
            actorId: 'actor-1',
            actorType: 'user',
            actorName: 'admin',
            requestPath: '/analyses',
            requestMethod: 'POST',
            requestIpAddress: '10.0.0.1',
            requestUserAgent: 'vitest',
        });
    });

    it('should stamp the audited row\'s realm, and leave a realm-less row realm-less', async () => {
        // Event reads are realm-scoped: an unstamped event is visible only to
        // realm-less (ownOrNull / any) grants, i.e. to every realm or to none.
        await handler.handle(buildContext({ data: { realmId: 'realm-1' } }));
        expect(publisher.last.realmId).toBe('realm-1');

        await handler.handle(buildContext({ data: { id: 'master-image-1' } }));
        expect(publisher.last.realmId).toBeUndefined();
    });

    it('should dispatch both references of a deleted project node', async () => {
        await handler.handle(buildContext({
            metadata: entityMetadata('projectNode', 'pn-1', 'deleted'),
            data: { id: 'pn-1' },
            dataPrevious: {
                id: 'pn-1',
                projectId: 'project-1',
                nodeId: 'node-1',
            },
        }));

        expect(publisher.last.references).toEqual([
            { refType: 'project', refId: 'project-1' },
            { refType: 'node', refId: 'node-1' },
        ]);
    });

    it('should store the project realm of a project node', async () => {
        await handler.handle(buildContext({
            metadata: entityMetadata('projectNode', 'pn-1', 'created'),
            data: {
                id: 'pn-1',
                projectRealmId: 'realm-p',
                nodeRealmId: 'realm-n',
            },
        }));

        expect(publisher.last.realmId).toBe('realm-p');
    });

    it('should store the analysis realm of an analysis node', async () => {
        await handler.handle(buildContext({
            metadata: entityMetadata('analysisNode', 'an-1', 'updated'),
            data: { id: 'an-1' },
            dataPrevious: {
                id: 'an-1',
                analysisRealmId: 'realm-a',
                nodeRealmId: 'realm-n',
            },
        }));

        expect(publisher.last.realmId).toBe('realm-a');
    });

    it('should keep realmId for other entities', async () => {
        await handler.handle(buildContext({
            metadata: entityMetadata('analysis', 'a-1', 'created'),
            data: {
                id: 'a-1',
                realmId: 'realm-1',
                projectRealmId: 'realm-x',
            },
        }));

        expect(publisher.last.realmId).toBe('realm-1');
    });

    it('should leave a row without any realm realm-less', async () => {
        await handler.handle(buildContext({
            metadata: entityMetadata('projectNode', 'pn-1', 'created'),
            data: { id: 'pn-1', realmId: 'ignored' },
        }));

        expect(publisher.last.realmId).toBeUndefined();
    });

    it('should prefer a null realm in the save payload over the previous row', async () => {
        await handler.handle(buildContext({
            metadata: entityMetadata('analysis', 'a-1', 'updated'),
            data: { id: 'a-1', realmId: null },
            dataPrevious: { id: 'a-1', realmId: 'realm-1' },
        }));

        expect(publisher.last.realmId).toBeUndefined();
    });

    it('should fall back to the previous row for a realm that is undefined in the save payload', async () => {
        await handler.handle(buildContext({
            metadata: entityMetadata('analysis', 'a-1', 'updated'),
            data: { id: 'a-1', realmId: undefined },
            dataPrevious: { id: 'a-1', realmId: 'realm-1' },
        }));

        expect(publisher.last.realmId).toBe('realm-1');
    });

    it('should carry an IPv6 request address through unrewritten', async () => {
        await handler.handle(buildContext({
            metadata: {
                refType: 'analysis',
                event: 'created',
                requestIpAddress: '::1',
            },
        }));

        expect(publisher.last.requestIpAddress).toBe('::1');
    });

    it('should diff only the changed scalar properties on an update', async () => {
        await handler.handle(buildContext({
            data: {
                id: 'analysis-1',
                name: 'next',
                description: 'same',
            },
            dataPrevious: {
                id: 'analysis-1',
                name: 'previous',
                description: 'same',
            },
        }));

        expect(publisher.last.data).toEqual({ diff: { name: { next: 'next', previous: 'previous' } } });
    });

    it('should exclude timestamp properties from the diff', async () => {
        // Regression guard for plan 017: the exclusion used to be
        // `key.endsWith('_at')`, which matches NOTHING once the properties are
        // camelCase — every single update would have recorded timestamp churn.
        await handler.handle(buildContext({
            data: {
                id: 'analysis-1',
                name: 'same',
                createdAt: 'b',
                updatedAt: 'b',
                expiresAt: 'b',
            },
            dataPrevious: {
                id: 'analysis-1',
                name: 'same',
                createdAt: 'a',
                updatedAt: 'a',
                expiresAt: 'a',
            },
        }));

        expect(publisher.last.data).toEqual({ diff: {} });
    });

    it('should exclude credential-named properties from the diff', async () => {
        // `registry.accountSecret` is `select: false`: present in the save
        // payload, absent from the database pre-image, so it always compares as
        // changed. It used to be written verbatim into an audit row readable by
        // every EVENT_READ holder and rendered in the admin UI.
        await handler.handle(buildContext({
            metadata: {
                refType: 'registry',
                refId: 'registry-1',
                event: 'updated',
            },
            data: {
                id: 'registry-1',
                name: 'next',
                accountSecret: 's3cr3t',
            },
            dataPrevious: {
                id: 'registry-1',
                name: 'previous',
            },
        }));

        expect(publisher.last.data).toEqual({ diff: { name: { next: 'next', previous: 'previous' } } });
    });

    it('should skip object and array valued properties in the diff', async () => {
        await handler.handle(buildContext({
            data: {
                id: 'analysis-1',
                labels: { a: '2' },
                nodes: ['b'],
            },
            dataPrevious: {
                id: 'analysis-1',
                labels: { a: '1' },
                nodes: ['a'],
            },
        }));

        expect(publisher.last.data).toEqual({ diff: {} });
    });

    it('should not diff when the event is not an update', async () => {
        await handler.handle(buildContext({
            metadata: { refType: 'analysis', event: 'created' },
            data: { id: 'analysis-1', name: 'next' },
            dataPrevious: { id: 'analysis-1', name: 'previous' },
        }));

        expect(publisher.last.data).toEqual({});
    });

    it('should not stamp retention (owned by the telemetry ingest)', async () => {
        // EVENT_RETENTION_DAYS is applied by EventComponentCreateHandler, which
        // owns the table and runs the sweep. A re-added producer-side stamp
        // would silently pin the old hard-coded window.
        await handler.handle(buildContext({ metadata: { refType: 'analysis', event: 'created' } }));

        expect(publisher.last.expiring).toBeUndefined();
        expect(publisher.last.expiresAt).toBeUndefined();
    });

    it('should not throw when no publisher is available', async () => {
        const detached = new EntityEventHandler();

        await expect(detached.handle(buildContext())).resolves.toBeUndefined();
    });
});
