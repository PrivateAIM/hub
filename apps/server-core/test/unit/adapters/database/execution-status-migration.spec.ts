/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { randomUUID } from 'node:crypto';
import { ProcessStatus, aggregateProcessStatus } from '@privateaim/kit';
import type { DataSource, MigrationInterface } from 'typeorm';
import { readDataSourceOptionsFromEnv } from 'typeorm-extension';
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
} from '../../../../src/adapters/database/index.ts';
import { AddAnalysisUserAndNodeTypeIndexesAndRecalculateExecutionStatus1789300000000 as MySQLMigration } from '../../../../src/adapters/database/migrations/mysql/1789300000000-AddAnalysisUserAndNodeTypeIndexesAndRecalculateExecutionStatus.ts';
import { AddAnalysisUserAndNodeTypeIndexesAndRecalculateExecutionStatus1789300000000 as PostgresMigration } from '../../../../src/adapters/database/migrations/postgres/1789300000000-AddAnalysisUserAndNodeTypeIndexesAndRecalculateExecutionStatus.ts';
import { createTestDatabaseApplication } from '../../../app/index.ts';

type Status = `${ProcessStatus}` | null;

const databaseType = readDataSourceOptionsFromEnv()?.type;

const UPDATED_AT = '2026-03-02T00:00:00.000Z';

// The table of `aggregateProcessStatus` in @privateaim/kit.
const CASES: [Status[], Status][] = [
    [[], null],
    [[null, null], null],
    [['executed', 'executed'], 'executed'],
    [['executed', null], 'executing'],
    [['stopped', 'executing'], 'executing'],
    [['stopped', 'executed'], 'stopped'],
    [['stopped', null], 'stopped'],
    [['stopping', 'started'], 'started'],
    [['starting', null], 'starting'],
    [['executing', 'failed', null], 'failed'],
];

const STATUSES: Status[] = [null, ...Object.values(ProcessStatus)];
const PAIRS: [Status[], Status][] = STATUSES.flatMap((first, index) => STATUSES
    .slice(index)
    .map((second): [Status[], Status] => [[first, second], aggregateProcessStatus([first, second])]));

/**
 * sqlite runs no migration. The suite's schema is synchronized, so it already
 * holds the indexes: `down()` finds them only under the names typeorm derives.
 */
describe.skipIf(databaseType !== 'mysql' && databaseType !== 'postgres')('recalculation of the execution status of an analysis', () => {
    const suite = createTestDatabaseApplication();

    let dataSource: DataSource;
    let migration: MigrationInterface;
    let projectId: string;
    const nodeIds: string[] = [];

    const run = async (direction: 'up' | 'down') => {
        const queryRunner = dataSource.createQueryRunner();

        try {
            // as the migration runner does (`migrationsTransactionMode: 'each'`)
            await queryRunner.startTransaction();
            await migration[direction](queryRunner);
            await queryRunner.commitTransaction();
        } catch (e) {
            await queryRunner.rollbackTransaction();

            throw e;
        } finally {
            await queryRunner.release();
        }
    };

    const seedAnalysis = async (statuses: Status[], executionStatus: Status) => {
        const analyses = dataSource.getRepository(AnalysisEntity);
        const analysis = await analyses.save(analyses.create({
            name: `analysis-${randomUUID()}`,
            realmId: randomUUID(),
            projectId,
            executionStatus,
        }));

        const analysisNodes = dataSource.getRepository(AnalysisNodeEntity);

        await analysisNodes.insert(statuses.map((status, index) => ({
            id: randomUUID(),
            analysisId: analysis.id,
            analysisRealmId: analysis.realmId,
            nodeId: nodeIds[index],
            nodeRealmId: analysis.realmId,
            executionStatus: status as ProcessStatus | null,
        })));

        await analyses.update(analysis.id, { updatedAt: UPDATED_AT });

        return analysis.id;
    };

    beforeAll(async () => {
        await suite.setup();

        dataSource = suite.dataSource;
        migration = databaseType === 'mysql' ? new MySQLMigration() : new PostgresMigration();

        const projects = dataSource.getRepository(ProjectEntity);

        projectId = (await projects.save(projects.create({ name: `project-${randomUUID()}`, realmId: randomUUID() }))).id;

        const nodes = dataSource.getRepository(NodeEntity);

        for (let i = 0; i < 3; i++) {
            nodeIds.push((await nodes.save(nodes.create({ name: `node-${randomUUID()}`, realmId: randomUUID() }))).id);
        }
    });

    afterAll(async () => {
        await suite.teardown();
    });

    it('should give every analysis the status of its nodes and keep updated_at', async () => {
        const seeded: {
            id: string, 
            statuses: Status[], 
            expected: Status 
        }[] = [];

        // once from a wrong status and once from none, so every row changes at least once
        for (const [statuses, expected] of [...CASES, ...PAIRS]) {
            for (const before of [null, expected === 'started' ? 'executed' : 'started'] satisfies Status[]) {
                seeded.push({
                    id: await seedAnalysis(statuses, before),
                    statuses,
                    expected,
                });
            }
        }

        const read = async () => {
            const rows = await dataSource.getRepository(AnalysisEntity).findBy({ projectId });
            const byId = new Map(rows.map((row) => [row.id, row]));

            return seeded.map(({ id, statuses }) => ({
                statuses,
                status: byId.get(id)?.executionStatus,
                updatedAt: byId.get(id)?.updatedAt,
            }));
        };

        const expected = seeded.map((row) => ({
            statuses: row.statuses,
            status: row.expected,
            updatedAt: UPDATED_AT,
        }));

        await run('down');
        await run('up');

        expect(await read()).toEqual(expected);

        // down() keeps the values, a second up() finds nothing to change
        await run('down');
        expect(await read()).toEqual(expected);

        await run('up');
        expect(await read()).toEqual(expected);
    });
});
