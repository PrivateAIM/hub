/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { randomUUID } from 'node:crypto';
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
    NodeEntity,
    ProjectEntity,
} from '../../../../../src/adapters/database/index.ts';
import { DatabaseInjectionKey } from '../../../../../src/app/modules/database/index.ts';
import type { IAnalysisNodeRepository } from '../../../../../src/core/entities/analysis-node/types.ts';
import { createTestDatabaseApplication } from '../../../../app';

const DAY = 24 * 60 * 60 * 1000;
const REALM = randomUUID();

describe('analysis-node repository findStaleAnalyses', () => {
    const suite = createTestDatabaseApplication();
    let dataSource: DataSource;
    let repository: IAnalysisNodeRepository;
    let projectId: string;

    /** Raw, parameterised: `@UpdateDateColumn` rewrites updatedAt on a typeorm update. */
    async function backdate(id: string, age: number) {
        const date = new Date(Date.now() - age);

        switch (dataSource.options.type) {
            case 'postgres':
                await dataSource.query('UPDATE analysis_nodes SET updated_at = $1 WHERE id = $2', [date, id]);

                break;
            case 'better-sqlite3':
                await dataSource.query(
                    'UPDATE analysis_nodes SET updated_at = ? WHERE id = ?',
                    [date.toISOString().replace('T', ' ').replace('Z', ''), id],
                );

                break;
            default:
                await dataSource.query('UPDATE analysis_nodes SET updated_at = ? WHERE id = ?', [date, id]);
        }
    }

    /** Seeds an analysis with one analysis-node per given age (ms before now). */
    async function seedAnalysis(ages: number[]): Promise<string> {
        const analysisRepository = dataSource.getRepository(AnalysisEntity);
        const analysis = await analysisRepository.save(analysisRepository.create({
            name: `analysis-${randomUUID().slice(0, 8)}`,
            realmId: REALM,
            projectId,
        }));

        const nodeRepository = dataSource.getRepository(NodeEntity);
        const analysisNodeRepository = dataSource.getRepository(AnalysisNodeEntity);

        for (const age of ages) {
            const node = await nodeRepository.save(nodeRepository.create({
                name: `node-${randomUUID().slice(0, 8)}`,
                realmId: REALM,
            }));
            const analysisNode = await analysisNodeRepository.save(analysisNodeRepository.create({
                analysisId: analysis.id,
                analysisRealmId: REALM,
                nodeId: node.id,
                nodeRealmId: REALM,
            }));

            await backdate(analysisNode.id, age);
        }

        return analysis.id;
    }

    beforeAll(async () => {
        await suite.setup();
        dataSource = suite.dataSource;
        repository = suite.container.resolve(DatabaseInjectionKey.AnalysisNodeRepository);

        const projectRepository = dataSource.getRepository(ProjectEntity);
        const project = await projectRepository.save(projectRepository.create({
            name: `project-${randomUUID().slice(0, 8)}`,
            realmId: REALM,
        }));

        projectId = project.id;
    });

    afterAll(async () => {
        await suite.teardown();
    });

    it('should return an analysis whose every node is older than before', async () => {
        const id = await seedAnalysis([10 * DAY, 10 * DAY]);

        const result = await repository.findStaleAnalyses(new Date(Date.now() - 7 * DAY));
        const entry = result.find((item) => item.analysisId === id);

        expect(entry).toBeDefined();
        expect(Math.abs(entry.lastUpdatedAt.getTime() - (Date.now() - 10 * DAY))).toBeLessThan(5000);
    });

    it('should skip an analysis with one recent node', async () => {
        const id = await seedAnalysis([10 * DAY, 1 * DAY]);

        const result = await repository.findStaleAnalyses(new Date(Date.now() - 7 * DAY));

        expect(result.some((item) => item.analysisId === id)).toBe(false);
    });

    it('should not return an analysis without nodes', async () => {
        const id = await seedAnalysis([]);

        const result = await repository.findStaleAnalyses(new Date(Date.now() + DAY));

        expect(result.some((item) => item.analysisId === id)).toBe(false);
    });

    it('should return a Date for lastUpdatedAt', async () => {
        const id = await seedAnalysis([10 * DAY]);

        const result = await repository.findStaleAnalyses(new Date(Date.now() - 7 * DAY));
        const entry = result.find((item) => item.analysisId === id);

        expect(entry.lastUpdatedAt).toBeInstanceOf(Date);
    });
});
