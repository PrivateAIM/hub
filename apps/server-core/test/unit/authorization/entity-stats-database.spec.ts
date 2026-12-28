/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { randomUUID } from 'node:crypto';
import { ProcessStatus } from '@privateaim/kit';
import type { ActorContext } from '@privateaim/server-kit';
import { LruStatsCache } from '@privateaim/server-kit';
import { createScopedActor } from '@privateaim/server-test-kit';
import type { DataSource } from 'typeorm';
import {
    afterAll,
    beforeAll,
    beforeEach,
    describe,
    expect,
    it,
} from 'vitest';
import {
    AnalysisEntity,
    AnalysisNodeEntity,
    NodeEntity,
    ProjectEntity,
} from '../../../src/adapters/database/index.ts';
import { AnalysisInjectionKey } from '../../../src/app/modules/analysis/index.ts';
import { DatabaseInjectionKey } from '../../../src/app/modules/database/index.ts';
import { AnalysisNodeService, createAnalysisNodeStatsService, createAnalysisStatsService } from '../../../src/core/index.ts';
import { decodeQuery } from '../../../src/core/query/index.ts';
import { analysisSchema } from '../../../src/core/entities/analysis/schema.ts';
import { ANALYSIS_REACH_TARGET, AnalysisReachService } from '../../../src/core/services/analysis-reach/index.ts';
import { createTestDatabaseApplication } from '../../app';

// The statistic of analyses counts what the caller's list shows, for every
// way of reaching an analysis, against the suite's database.

const OWN_REALM = randomUUID();
const JOINED_REALM = randomUUID();
const THIRD_REALM = randomUUID();

const DAY = '2026-03-02T00:00:00.000Z';
const NEXT_DAY = '2026-03-03T00:00:00.000Z';

const uniqueName = (prefix: string) => `${prefix}-${randomUUID().slice(0, 8)}`;

describe('analysis statistics through the database repositories', () => {
    const suite = createTestDatabaseApplication();
    const projectName = uniqueName('project');

    let dataSource: DataSource;
    let reach: AnalysisReachService;
    let service: ReturnType<typeof createAnalysisStatsService>;
    let projectId: string;

    /** Every analysis of the suite, no other suite's. */
    let filter: string;

    async function seedAnalysis(data: Partial<AnalysisEntity>) {
        const repository = dataSource.getRepository(AnalysisEntity);
        const entity = await repository.save(repository.create({
            name: uniqueName('analysis'),
            realmId: OWN_REALM,
            projectId,
            ...data,
        }));

        await repository.update(entity.id, { createdAt: data.createdAt ?? DAY });

        return entity;
    }

    async function seedNode(realmId: string, clientId?: string) {
        const repository = dataSource.getRepository(NodeEntity);

        return repository.save(repository.create({
            name: uniqueName('node'),
            realmId,
            clientId,
        }));
    }

    async function join(analysis: AnalysisEntity, node: NodeEntity) {
        const repository = dataSource.getRepository(AnalysisNodeEntity);

        return repository.save(repository.create({
            analysisId: analysis.id,
            analysisRealmId: analysis.realmId,
            nodeId: node.id,
            nodeRealmId: node.realmId,
        }));
    }

    const nodeClientId = randomUUID();
    const analysisClientId = randomUUID();

    let started: AnalysisEntity;
    let idle: AnalysisEntity;
    let joinedNode: NodeEntity;

    beforeAll(async () => {
        await suite.setup();

        dataSource = suite.dataSource;

        const { container } = suite;

        reach = new AnalysisReachService({
            analysisNodeRepository: container.resolve(DatabaseInjectionKey.AnalysisNodeRepository),
            analysisRepository: container.resolve(DatabaseInjectionKey.AnalysisRepository),
            nodeRepository: container.resolve(DatabaseInjectionKey.NodeRepository),
        });

        const projectRepository = dataSource.getRepository(ProjectEntity);
        const project = await projectRepository.save(projectRepository.create({ name: projectName, realmId: OWN_REALM }));

        projectId = project.id;
        filter = `eq(projectId,'${projectId}')`;

        // OWN_REALM: two started, one never started, one finished a day later
        started = await seedAnalysis({ executionStatus: ProcessStatus.STARTED, configurationLocked: true });

        await seedAnalysis({ executionStatus: ProcessStatus.STARTED, configurationLocked: true });
        idle = await seedAnalysis({ clientId: analysisClientId });
        await seedAnalysis({ executionStatus: ProcessStatus.EXECUTED, createdAt: NEXT_DAY });
        // THIRD_REALM: one nobody else takes part in
        await seedAnalysis({ realmId: THIRD_REALM, executionStatus: ProcessStatus.FAILED });

        joinedNode = await seedNode(JOINED_REALM, nodeClientId);

        // two nodes of one realm: the analysis still counts once
        await join(started, joinedNode);
        await join(started, await seedNode(JOINED_REALM));
    }, 120_000);

    beforeEach(() => {
        service = createAnalysisStatsService({
            repository: suite.container.resolve(DatabaseInjectionKey.AnalysisRepository),
            reach,
            cache: new LruStatsCache(),
        });
    });

    afterAll(async () => {
        await suite.teardown();
    });

    const count = (actor: ActorContext, input: Record<string, any> = {}) => service.getMany({
        filter: `and(gte(createdAt,'2026-03-01T00:00:00.000Z'),lt(createdAt,'2026-04-01T00:00:00.000Z'),${filter})`,
        group: 'bucket(createdAt,day)',
        aggregate: 'count',
        ...input,
    }, actor);

    const list = async (actor: ActorContext) => {
        const decoded = await decodeQuery({ filter }, { schema: analysisSchema, actor });

        return reach.findMany(
            suite.container.resolve(DatabaseInjectionKey.AnalysisRepository),
            decoded,
            await reach.resolve(actor, ANALYSIS_REACH_TARGET, { query: decoded }),
        );
    };

    const sum = (rows: { count: number }[]) => rows.reduce((total, row) => total + row.count, 0);

    it.each([
        ['a grant of every realm', () => createScopedActor({ realmScope: 'any' }), 5],
        ['the owner realm', () => createScopedActor({ realmScope: 'own', realmId: OWN_REALM }), 4],
        ['a participating realm', () => createScopedActor({ realmScope: 'own', realmId: JOINED_REALM }), 1],
        ['a third realm', () => createScopedActor({ realmScope: 'own', realmId: THIRD_REALM }), 1],
        ['a realm without a part in any', () => createScopedActor({ realmScope: 'own' }), 0],
        ['the client of a participating node', () => createScopedActor({
            realmScope: 'none',
            realmId: JOINED_REALM,
            identity: {
                type: 'client',
                id: nodeClientId,
                realmId: JOINED_REALM,
            },
        }), 1],
        ['the client of an analysis', () => createScopedActor({
            realmScope: 'none',
            realmId: OWN_REALM,
            identity: {
                type: 'client',
                id: analysisClientId,
                realmId: OWN_REALM,
            },
        }), 1],
    ])('should count what the list shows to %s', async (_name, createActor, expected) => {
        const actor = createActor();
        const { data, meta } = await count(actor);

        expect((await list(actor)).data).toHaveLength(expected);
        expect(meta.total).toBe(expected);
        expect(sum(data)).toBe(expected);

        const states = await count(actor, { filter, group: 'executionStatus' });

        expect(states.meta.total).toBe(expected);
        expect(sum(states.data)).toBe(expected);
    });

    it.each([
        ['a grant of every realm', () => createScopedActor({ realmScope: 'any' })],
        ['the owner realm', () => createScopedActor({ realmScope: 'own', realmId: OWN_REALM })],
        ['a participating realm', () => createScopedActor({ realmScope: 'own', realmId: JOINED_REALM })],
        ['a third realm', () => createScopedActor({ realmScope: 'own', realmId: THIRD_REALM })],
        ['the client of a participating node', () => createScopedActor({
            realmScope: 'none',
            realmId: JOINED_REALM,
            identity: {
                type: 'client',
                id: nodeClientId,
                realmId: JOINED_REALM,
            },
        })],
    ])('should count the analysis nodes the list shows to %s', async (name, createActor) => {
        const { container } = suite;
        const repository = container.resolve(DatabaseInjectionKey.AnalysisNodeRepository);
        const actor = createActor();
        const query = { filter: `eq(analysisId,'${started.id}')` };

        const list = await new AnalysisNodeService({
            repository,
            analysisRepository: container.resolve(DatabaseInjectionKey.AnalysisRepository),
            projectNodeRepository: container.resolve(DatabaseInjectionKey.ProjectNodeRepository),
            recalculator: container.resolve(AnalysisInjectionKey.NodeRecalculator),
            reach,
        }).getMany(query, actor);

        const { data, meta } = await createAnalysisNodeStatsService({ repository, reach }).getMany({
            ...query,
            group: 'approvalStatus',
            aggregate: 'count',
        }, actor);

        expect(meta.total).toBe(list.data.length);
        expect(sum(data)).toBe(list.data.length);
        expect(list.data.length > 0).toBe(name !== 'a third realm');
    });

    it('should count nothing for a grant decided per row', async () => {
        const actor = createScopedActor({
            realmScope: 'any',
            realmId: JOINED_REALM,
            policy: () => true,
        });
        const { data, meta } = await count(actor);

        expect((await list(actor)).data).toHaveLength(5);
        expect(data).toEqual([]);
        expect(meta.total).toBe(0);
        expect((await count(actor, { filter, group: 'executionStatus' })).meta.total).toBe(0);
    });

    it('should count several rows per group, a missing status as a group of its own', async () => {
        const { data } = await count(createScopedActor({ realmScope: 'own', realmId: OWN_REALM }), { group: 'bucket(createdAt,day),executionStatus,configurationLocked' });

        expect(data).toHaveLength(3);
        expect(data).toEqual(expect.arrayContaining([
            {
                createdAt: DAY,
                executionStatus: null,
                configurationLocked: false,
                count: 1,
            },
            {
                createdAt: DAY,
                executionStatus: ProcessStatus.STARTED,
                configurationLocked: true,
                count: 2,
            },
            {
                createdAt: NEXT_DAY,
                executionStatus: ProcessStatus.EXECUTED,
                configurationLocked: false,
                count: 1,
            },
        ]));
    });

    it('should not multiply the counts by a joined relation', async () => {
        const { data, meta } = await count(
            createScopedActor({ realmScope: 'any' }),
            { filter: `and(gte(createdAt,'2026-03-01T00:00:00.000Z'),eq(project.name,'${projectName}'))` },
        );

        expect(sum(data)).toBe(5);
        expect(meta.total).toBe(5);
    });

    it('should leave the window out of the total', async () => {
        const { data, meta } = await count(
            createScopedActor({ realmScope: 'any' }),
            { filter: `and(gte(createdAt,'${NEXT_DAY}'),${filter})` },
        );

        expect(data).toEqual([{ createdAt: NEXT_DAY, count: 1 }]);
        expect(meta.total).toBe(5);
    });

    // last: it changes who takes part
    it('should not answer a changed reach from the cache', async () => {
        const actor = createScopedActor({ realmScope: 'own', realmId: JOINED_REALM });

        expect((await count(actor)).meta.total).toBe(1);

        await join(idle, joinedNode);

        const { data, meta } = await count(actor);

        expect(sum(data)).toBe(2);
        expect(meta.total).toBe(2);
    });
});
