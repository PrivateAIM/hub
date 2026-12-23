/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { DomainType } from '@privateaim/core-kit';
import { DomainEventName } from '@privateaim/kit';
import { BaseSubscriber } from '@privateaim/server-db-kit';
import { FakeEntityEventPublisher } from '@privateaim/server-test-kit';
import {
    afterAll,
    beforeAll,
    beforeEach,
    describe,
    expect,
    it,
} from 'vitest';
import { DatabaseInjectionKey } from '../../../src/app/modules/database/index.ts';
import { createTestApplication } from '../../app';
import { createTestNode, createTestProject } from '../../utils/domains';

/**
 * The audit data of an entity event: who changed the row, by which request.
 */
describe('entity event metadata', () => {
    const suite = createTestApplication();
    const publisher = new FakeEntityEventPublisher();

    beforeAll(async () => {
        await suite.setup();

        for (const subscriber of suite.container.resolve(DatabaseInjectionKey.DataSource).subscribers) {
            if (subscriber instanceof BaseSubscriber) {
                subscriber.setPublisher(publisher);
            }
        }
    });

    afterAll(async () => {
        await suite.teardown();
    });

    beforeEach(() => {
        publisher.clear();
    });

    const metadataOf = (refType: string, event: string) => publisher.published
        .map((ctx) => ctx.metadata)
        .filter((metadata) => metadata.refType === refType && metadata.event === event);

    const requestOf = (requestMethod: string, requestPath: string) => ({
        requestMethod,
        requestPath,
        requestUserAgent: expect.any(String),
        requestIpAddress: expect.any(String),
        actorId: expect.any(String),
        actorType: 'user',
    });

    it('should name the actor and the request of a create, an update and a delete', async () => {
        const { client } = suite;

        const { data: project } = await client.project.create(createTestProject());

        await client.project.update(project.id, { description: 'changed' });
        await client.project.delete(project.id);

        const reference = { refType: DomainType.PROJECT, refId: project.id };

        expect(metadataOf(DomainType.PROJECT, DomainEventName.CREATED)).toEqual([{
            ...reference,
            event: DomainEventName.CREATED,
            ...requestOf('POST', '/projects'),
        }]);
        expect(metadataOf(DomainType.PROJECT, DomainEventName.UPDATED)).toEqual([{
            ...reference,
            event: DomainEventName.UPDATED,
            ...requestOf('POST', `/projects/${project.id}`),
        }]);
        expect(metadataOf(DomainType.PROJECT, DomainEventName.DELETED)).toEqual([{
            ...reference,
            event: DomainEventName.DELETED,
            ...requestOf('DELETE', `/projects/${project.id}`),
        }]);
    });

    it('should name them on the event of a cascaded delete', async () => {
        const { client } = suite;

        const { data: project } = await client.project.create(createTestProject());
        const { data: node } = await client.node.create(createTestNode());
        const { data: projectNode } = await client.projectNode.create({ nodeId: node.id, projectId: project.id });

        publisher.clear();

        await client.node.delete(node.id);

        const request = requestOf('DELETE', `/nodes/${node.id}`);

        expect(metadataOf(DomainType.PROJECT_NODE, DomainEventName.DELETED)).toEqual([{
            refType: DomainType.PROJECT_NODE,
            refId: projectNode.id,
            event: DomainEventName.DELETED,
            ...request,
        }]);
        expect(metadataOf(DomainType.NODE, DomainEventName.DELETED)).toEqual([{
            refType: DomainType.NODE,
            refId: node.id,
            event: DomainEventName.DELETED,
            ...request,
        }]);
    });

    it('should name nobody on a write without a request', async () => {
        const repository = suite.container.resolve(DatabaseInjectionKey.ProjectRepository);

        const { data: { id } } = await suite.client.project.create(createTestProject());
        const entity = await repository.findOneById(id);

        publisher.clear();

        await repository.save(repository.merge(entity!, { description: 'changed' }));

        expect(publisher.published.map((ctx) => ctx.metadata)).toEqual([{
            refType: DomainType.PROJECT,
            refId: id,
            event: DomainEventName.UPDATED,
        }]);
    });
});
