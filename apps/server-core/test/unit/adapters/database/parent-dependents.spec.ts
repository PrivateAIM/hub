/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { randomUUID } from 'node:crypto';
import { AnalysisBucketType, DomainType, RegistryProjectType } from '@privateaim/core-kit';
import { DomainEventName } from '@privateaim/kit';
import { BaseSubscriber } from '@privateaim/server-db-kit';
import { runWithEntityEventContext } from '@privateaim/server-kit';
import { FakeEntityEventPublisher } from '@privateaim/server-test-kit';
import type { DataSource, EntitySubscriberInterface, RemoveEvent } from 'typeorm';
import {
    afterAll,
    beforeAll,
    describe,
    expect,
    it,
} from 'vitest';
import {
    AnalysisBucketEntity,
    AnalysisBucketFileEntity,
    AnalysisEntity,
    AnalysisNodeEntity,
    NodeEntity,
    ProjectEntity,
    ProjectNodeEntity,
    RegistryEntity,
    RegistryProjectEntity,
} from '../../../../src/adapters/database/index.ts';
import { DatabaseInjectionKey } from '../../../../src/app/modules/database/index.ts';
import type {
    IAnalysisRepository,
    IProjectRepository,
    IRegistryRepository,
} from '../../../../src/core/index.ts';
import { createTestDatabaseApplication } from '../../../app/index.ts';

/**
 * Refuses the removal of one analysis, so the transaction around its
 * dependents rolls back.
 */
class RefusingAnalysisRemoveSubscriber implements EntitySubscriberInterface<AnalysisEntity> {
    public refusedId: string | undefined;

    listenTo() {
        return AnalysisEntity;
    }

    beforeRemove(event: RemoveEvent<AnalysisEntity>) {
        const id = event.entity?.id ?? event.databaseEntity?.id;

        if (this.refusedId && id === this.refusedId) {
            throw new Error('analysis removal refused');
        }
    }
}

/**
 * Child rows of an analysis, a project or a registry were removed by the
 * database cascade alone, so no DELETED event reached realtime clients. The
 * repository adapters remove them through their repositories first
 * (typeorm-extension's `removeEntityDependents`).
 */
describe('parent repository remove', () => {
    const suite = createTestDatabaseApplication();
    const publisher = new FakeEntityEventPublisher();
    const refusing = new RefusingAnalysisRemoveSubscriber();
    const realmId = randomUUID();

    let dataSource: DataSource;
    let analysisRepository: IAnalysisRepository;
    let projectRepository: IProjectRepository;
    let registryRepository: IRegistryRepository;

    beforeAll(async () => {
        await suite.setup();
        dataSource = suite.container.resolve(DatabaseInjectionKey.DataSource);
        analysisRepository = suite.container.resolve(DatabaseInjectionKey.AnalysisRepository);
        projectRepository = suite.container.resolve(DatabaseInjectionKey.ProjectRepository);
        registryRepository = suite.container.resolve(DatabaseInjectionKey.RegistryRepository);

        for (const subscriber of dataSource.subscribers) {
            if (subscriber instanceof BaseSubscriber) {
                subscriber.setPublisher(publisher);
            }
        }

        dataSource.subscribers.push(refusing);
    });

    afterAll(async () => {
        await suite.teardown();
    });

    const suffix = () => randomUUID().slice(0, 8);

    async function seedProject() {
        const repository = dataSource.getRepository(ProjectEntity);
        const project = await repository.save(repository.create({ name: `project-${suffix()}`, realmId }));

        const nodeRepository = dataSource.getRepository(NodeEntity);
        const node = await nodeRepository.save(nodeRepository.create({ name: `node-${suffix()}`, realmId }));

        const projectNodeRepository = dataSource.getRepository(ProjectNodeEntity);
        const projectNode = await projectNodeRepository.save(projectNodeRepository.create({
            projectId: project.id,
            projectRealmId: realmId,
            nodeId: node.id,
            nodeRealmId: realmId,
        }));

        return {
            project,
            node,
            projectNode,
        };
    }

    async function seedAnalysis() {
        const { project, node } = await seedProject();

        const repository = dataSource.getRepository(AnalysisEntity);
        const analysis = await repository.save(repository.create({
            name: `analysis-${suffix()}`,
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

        const bucketRepository = dataSource.getRepository(AnalysisBucketEntity);
        const bucket = await bucketRepository.save(bucketRepository.create({
            type: AnalysisBucketType.CODE,
            bucketId: randomUUID(),
            analysisId: analysis.id,
            realmId,
        }));

        const fileRepository = dataSource.getRepository(AnalysisBucketFileEntity);
        const file = await fileRepository.save(fileRepository.create({
            path: 'main.py',
            bucketId: bucket.bucketId,
            bucketFileId: randomUUID(),
            analysisId: analysis.id,
            analysisBucketId: bucket.id,
            realmId,
        }));

        return {
            analysis,
            analysisNode,
            bucket,
            file,
        };
    }

    async function seedRegistry() {
        const repository = dataSource.getRepository(RegistryEntity);
        const registry = await repository.save(repository.create({ name: `registry-${suffix()}`, host: `${suffix()}.example.org` }));

        const projectRepository = dataSource.getRepository(RegistryProjectEntity);
        const registryProject = await projectRepository.save(projectRepository.create({
            name: `rp-${suffix()}`,
            externalName: `rp-${suffix()}`,
            type: RegistryProjectType.DEFAULT,
            registryId: registry.id,
            realmId,
        }));

        return { registry, registryProject };
    }

    function findDeleted(refType: string, refId: string) {
        return publisher.published.find((ctx) => ctx.metadata.event === DomainEventName.DELETED &&
            ctx.metadata.refType === refType &&
            ctx.metadata.refId === refId);
    }

    function expectAnalysisDependentsDeleted(seeded: Awaited<ReturnType<typeof seedAnalysis>>, actorId?: string) {
        for (const [refType, refId] of [
            [DomainType.ANALYSIS_NODE, seeded.analysisNode.id],
            [DomainType.ANALYSIS_BUCKET, seeded.bucket.id],
            [DomainType.ANALYSIS_BUCKET_FILE, seeded.file.id],
        ] as const) {
            const event = findDeleted(refType, refId);

            expect(event, `${refType} DELETED`).toBeDefined();

            if (actorId) {
                expect(event!.metadata.actorId).toEqual(actorId);
            }
        }
    }

    it('should publish DELETED for the nodes, buckets and files of a removed analysis', async () => {
        const seeded = await seedAnalysis();

        publisher.clear();

        await runWithEntityEventContext({ actorId: 'actor-1' }, () => analysisRepository.remove(seeded.analysis));

        expectAnalysisDependentsDeleted(seeded, 'actor-1');

        await expect(dataSource.getRepository(AnalysisBucketFileEntity).findOneBy({ id: seeded.file.id })).resolves.toBeNull();
        await expect(dataSource.getRepository(AnalysisBucketEntity).findOneBy({ id: seeded.bucket.id })).resolves.toBeNull();
        await expect(dataSource.getRepository(AnalysisNodeEntity).findOneBy({ id: seeded.analysisNode.id })).resolves.toBeNull();
    });

    it('should publish DELETED for the dependents of analyses removed in bulk', async () => {
        const first = await seedAnalysis();
        const second = await seedAnalysis();

        publisher.clear();

        await analysisRepository.removeMany([first.analysis, second.analysis]);

        expectAnalysisDependentsDeleted(first);
        expectAnalysisDependentsDeleted(second);
    });

    it('should keep the dependents, and publish no DELETED for them, when the analysis removal fails', async () => {
        const seeded = await seedAnalysis();

        publisher.clear();
        refusing.refusedId = seeded.analysis.id;

        try {
            await expect(analysisRepository.remove(seeded.analysis)).rejects.toThrow('analysis removal refused');
        } finally {
            refusing.refusedId = undefined;
        }

        await expect(dataSource.getRepository(AnalysisEntity).findOneBy({ id: seeded.analysis.id })).resolves.not.toBeNull();
        await expect(dataSource.getRepository(AnalysisNodeEntity).findOneBy({ id: seeded.analysisNode.id })).resolves.not.toBeNull();
        await expect(dataSource.getRepository(AnalysisBucketEntity).findOneBy({ id: seeded.bucket.id })).resolves.not.toBeNull();
        await expect(dataSource.getRepository(AnalysisBucketFileEntity).findOneBy({ id: seeded.file.id })).resolves.not.toBeNull();

        // the rolled-back removal published nothing
        expect(publisher.published.filter((ctx) => ctx.metadata.event === DomainEventName.DELETED)).toEqual([]);
    });

    it('should publish DELETED for the node assignments of a removed project', async () => {
        const seeded = await seedProject();

        publisher.clear();

        await runWithEntityEventContext({ actorId: 'actor-2' }, () => projectRepository.remove(seeded.project));

        const event = findDeleted(DomainType.PROJECT_NODE, seeded.projectNode.id);

        expect(event).toBeDefined();
        expect(event!.metadata.actorId).toEqual('actor-2');
        await expect(dataSource.getRepository(ProjectNodeEntity).findOneBy({ id: seeded.projectNode.id })).resolves.toBeNull();
    });

    it('should publish DELETED for the node assignments of projects removed in bulk', async () => {
        const first = await seedProject();
        const second = await seedProject();

        publisher.clear();

        await projectRepository.removeMany([first.project, second.project]);

        expect(findDeleted(DomainType.PROJECT_NODE, first.projectNode.id)).toBeDefined();
        expect(findDeleted(DomainType.PROJECT_NODE, second.projectNode.id)).toBeDefined();
    });

    it('should publish DELETED for the projects of a removed registry', async () => {
        const seeded = await seedRegistry();

        publisher.clear();

        await registryRepository.remove(seeded.registry);

        expect(findDeleted(DomainType.REGISTRY_PROJECT, seeded.registryProject.id)).toBeDefined();
        await expect(dataSource.getRepository(RegistryProjectEntity).findOneBy({ id: seeded.registryProject.id })).resolves.toBeNull();
    });
});
