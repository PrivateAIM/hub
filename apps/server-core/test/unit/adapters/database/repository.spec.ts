/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { randomUUID } from 'node:crypto';
import type { AnalysisNode } from '@privateaim/core-kit';
import { defineQuery } from '@rapiq/core';
import { EntityConflictError } from 'repoly';
import { QueryCache } from '@privateaim/server-db-kit';
import type { DataSource } from 'typeorm';
import { readDataSourceOptionsFromEnv } from 'typeorm-extension';
import {
    afterAll,
    beforeAll,
    describe,
    expect,
    it,
} from 'vitest';
import { NodeEntity } from '../../../../src/adapters/database/entities/index.ts';
import { DatabaseInjectionKey } from '../../../../src/app/modules/database/index.ts';
import { NodeRepositoryAdapter } from '../../../../src/app/modules/database/repositories/node/index.ts';
import { schemaRegistry } from '../../../../src/core/query/index.ts';
import { createTestDatabaseApplication } from '../../../app/index.ts';
import { createTestNode, createTestProject } from '../../../utils/domains/index.ts';

const type = readDataSourceOptionsFromEnv()?.type;
// better-sqlite3 has no row locks
const lockable = type === 'mysql' || type === 'postgres';

describe('repository adapters', () => {
    const suite = createTestDatabaseApplication();
    let dataSource: DataSource;

    beforeAll(async () => {
        await suite.setup();
        dataSource = suite.container.resolve(DatabaseInjectionKey.DataSource);
    });

    afterAll(async () => {
        await suite.teardown();
    });

    const seedProject = async () => {
        const repository = suite.container.resolve(DatabaseInjectionKey.ProjectRepository);

        return repository.save(repository.create({ ...createTestProject(), realmId: randomUUID() }));
    };

    const seedNode = async () => {
        const repository = suite.container.resolve(DatabaseInjectionKey.NodeRepository);

        return repository.save(repository.create({ ...createTestNode(), realmId: randomUUID() }));
    };

    it('should count the rows of a joined and paged list, not the joined ones', async () => {
        const project = await seedProject();
        const analysisRepository = suite.container.resolve(DatabaseInjectionKey.AnalysisRepository);
        const analysis = await analysisRepository.save(analysisRepository.create({
            name: 'joined',
            projectId: project.id,
            realmId: project.realmId,
        }));
        const repository = suite.container.resolve(DatabaseInjectionKey.AnalysisNodeRepository);

        for (let i = 0; i < 3; i++) {
            const node = await seedNode();

            await repository.save(repository.create({
                analysisId: analysis.id,
                analysisRealmId: analysis.realmId,
                nodeId: node.id,
                nodeRealmId: node.realmId,
            }));
        }

        const { data, meta } = await repository.findMany(defineQuery<AnalysisNode>({
            filters: { analysisId: analysis.id },
            relations: ['analysis', 'node'],
            pagination: { limit: 2 },
        }));

        expect(meta).toMatchObject({ total: 3, limit: 2 });
        expect(data).toHaveLength(2);
        expect(data.every((row) => row.analysis.id === analysis.id && !!row.node.id)).toBe(true);
    });

    it('should keep the id of a removed entity', async () => {
        const project = await seedProject();
        const { id } = project;

        await suite.container.resolve(DatabaseInjectionKey.ProjectRepository).remove(project);

        expect(project.id).toBe(id);
    });

    it('should refuse a taken unique key with a conflict', async () => {
        const project = await seedProject();
        const node = await seedNode();
        const repository = suite.container.resolve(DatabaseInjectionKey.ProjectNodeRepository);
        const build = () => repository.create({
            projectId: project.id,
            projectRealmId: project.realmId,
            nodeId: node.id,
            nodeRealmId: node.realmId,
        });

        await repository.save(build());

        await expect(repository.save(build())).rejects.toThrow(EntityConflictError);
    });

    it.skipIf(!lockable)('should lock through a repository that takes more than the typeorm one', async () => {
        const node = await seedNode();
        const repository = new NodeRepositoryAdapter(dataSource.getRepository(NodeEntity), new QueryCache({ dataSource, registry: schemaRegistry }));
        const queryRunner = dataSource.createQueryRunner();

        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            // the other side: it holds the row and has not committed yet
            await queryRunner.query(`UPDATE nodes SET hidden = ${type === 'postgres' ? 'true' : '1'} WHERE id = '${node.id}'`);

            const pending = repository.updateLocked(node.id, (locked) => {
                locked.name = locked.hidden ? 'after' : 'before';

                return true;
            });

            await new Promise((resolve) => {
                setTimeout(resolve, 250);
            });

            await queryRunner.commitTransaction();

            expect((await pending)?.name).toBe('after');
        } finally {
            if (queryRunner.isTransactionActive) {
                await queryRunner.rollbackTransaction();
            }

            await queryRunner.release();
        }
    });
});
