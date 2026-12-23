/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { randomUUID } from 'node:crypto';
import { DomainType, NodeComponentStatus } from '@privateaim/core-kit';
import { DomainEventName } from '@privateaim/kit';
import { BaseSubscriber } from '@privateaim/server-db-kit';
import { runWithEntityEventContext } from '@privateaim/server-kit';
import { FakeEntityEventPublisher } from '@privateaim/server-test-kit';
import type { DataSource } from 'typeorm';
import {
    afterAll,
    beforeAll,
    describe,
    expect,
    it,
} from 'vitest';
import {
    AnalysisEntity,
    AnalysisNodeEntity,
    NodeComponentEntity,
    ProjectEntity,
    ProjectNodeEntity,
} from '../../../../src/adapters/database/index.ts';
import { DatabaseInjectionKey } from '../../../../src/app/modules/database/index.ts';
import type { INodeRepository } from '../../../../src/core/index.ts';
import { createTestDatabaseApplication } from '../../../app/index.ts';

/**
 * A node's project and analysis participations were removed by the database
 * cascade alone, so no DELETED event reached realtime clients. The node
 * adapter removes them through their repositories first
 * (typeorm-extension's `removeEntityDependents`).
 */
describe('node repository remove', () => {
    const suite = createTestDatabaseApplication();
    const publisher = new FakeEntityEventPublisher();
    const realmId = randomUUID();

    let dataSource: DataSource;
    let nodeRepository: INodeRepository;

    beforeAll(async () => {
        await suite.setup();
        dataSource = suite.container.resolve(DatabaseInjectionKey.DataSource);
        nodeRepository = suite.container.resolve(DatabaseInjectionKey.NodeRepository);

        for (const subscriber of dataSource.subscribers) {
            if (subscriber instanceof BaseSubscriber) {
                subscriber.setPublisher(publisher);
            }
        }
    });

    afterAll(async () => {
        await suite.teardown();
    });

    async function seedNode() {
        const node = await nodeRepository.save(nodeRepository.create({
            name: `node-${randomUUID().slice(0, 8)}`,
            realmId,
        }));

        const projectRepository = dataSource.getRepository(ProjectEntity);
        const project = await projectRepository.save(projectRepository.create({
            name: `project-${randomUUID().slice(0, 8)}`,
            realmId,
        }));

        const projectNodeRepository = dataSource.getRepository(ProjectNodeEntity);
        const projectNode = await projectNodeRepository.save(projectNodeRepository.create({
            projectId: project.id,
            projectRealmId: realmId,
            nodeId: node.id,
            nodeRealmId: realmId,
        }));

        const analysisRepository = dataSource.getRepository(AnalysisEntity);
        const analysis = await analysisRepository.save(analysisRepository.create({
            name: `analysis-${randomUUID().slice(0, 8)}`,
            realmId,
            projectId: project.id,
        }));

        const analysisNodeRepository = dataSource.getRepository(AnalysisNodeEntity);
        const analysisNode = await analysisNodeRepository.save(analysisNodeRepository.create({
            analysisId: analysis.id,
            analysisRealmId: realmId,
            nodeId: node.id,
            nodeRealmId: realmId,
        }));

        const componentRepository = dataSource.getRepository(NodeComponentEntity);
        const component = await componentRepository.save(componentRepository.create({
            name: 'storage',
            status: NodeComponentStatus.OK,
            reportedAt: new Date().toISOString(),
            nodeId: node.id,
        }));

        return {
            node,
            projectNode,
            analysisNode,
            component,
        };
    }

    function findDeleted(refType: string, refId: string) {
        return publisher.published.find((ctx) => ctx.metadata.event === DomainEventName.DELETED &&
            ctx.metadata.refType === refType &&
            ctx.metadata.refId === refId);
    }

    it('should publish DELETED for the project and analysis participations of a removed node', async () => {
        const {
            node,
            projectNode,
            analysisNode,
            component,
        } = await seedNode();

        const nodeId = node.id;

        publisher.clear();

        await runWithEntityEventContext({ actorId: 'actor-1' }, () => nodeRepository.remove(node));

        expect(findDeleted(DomainType.NODE, nodeId)).toBeDefined();

        const projectNodeEvent = findDeleted(DomainType.PROJECT_NODE, projectNode.id);

        expect(projectNodeEvent).toBeDefined();
        expect(projectNodeEvent!.metadata.actorId).toEqual('actor-1');

        const analysisNodeEvent = findDeleted(DomainType.ANALYSIS_NODE, analysisNode.id);

        expect(analysisNodeEvent).toBeDefined();
        expect(analysisNodeEvent!.metadata.actorId).toEqual('actor-1');

        await expect(dataSource.getRepository(ProjectNodeEntity).findOneBy({ id: projectNode.id })).resolves.toBeNull();
        await expect(dataSource.getRepository(AnalysisNodeEntity).findOneBy({ id: analysisNode.id })).resolves.toBeNull();
        await expect(dataSource.getRepository(NodeComponentEntity).findOneBy({ id: component.id })).resolves.toBeNull();
    });

    it('should publish DELETED for the participations of nodes removed in bulk', async () => {
        const first = await seedNode();
        const second = await seedNode();

        publisher.clear();

        await nodeRepository.removeMany([first.node, second.node]);

        for (const seeded of [first, second]) {
            expect(findDeleted(DomainType.PROJECT_NODE, seeded.projectNode.id)).toBeDefined();
            expect(findDeleted(DomainType.ANALYSIS_NODE, seeded.analysisNode.id)).toBeDefined();
        }
    });
});
