/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { randomUUID } from 'node:crypto';
import { DataSource } from 'typeorm';
import { readDataSourceOptionsFromEnv } from 'typeorm-extension';
import {
    afterAll,
    beforeAll,
    describe,
    expect,
    it,
} from 'vitest';
import { ProjectEntity } from '../../../../src/adapters/database/index.ts';
import { createTestDatabaseApplication } from '../../../app/index.ts';

const isMySQL = readDataSourceOptionsFromEnv()?.type === 'mysql';

const VALUES = [
    'it\'s',
    'C:\\data\\new',
    '\\\' OR 1=1 -- ',
    'trailing\\',
];

/**
 * A MySQL server in the NO_BACKSLASH_ESCAPES SQL mode reads a backslash as a
 * plain character. The `noBackslashEscapes` driver option
 * (`DB_DRIVER_EXTRA`, docs: deployment configuration) makes mysql2 escape
 * values in a form both modes read alike.
 */
describe.skipIf(!isMySQL)('mysql NO_BACKSLASH_ESCAPES', () => {
    const suite = createTestDatabaseApplication();
    let dataSource: DataSource;

    beforeAll(async () => {
        await suite.setup();

        const { options } = suite.dataSource;

        dataSource = new DataSource({
            ...options,
            extra: { ...options.extra, noBackslashEscapes: true },
            synchronize: false,
            migrationsRun: false,
        });
        await dataSource.initialize();
    });

    afterAll(async () => {
        if (dataSource?.isInitialized) {
            await dataSource.destroy();
        }

        await suite.teardown();
    });

    it.each(VALUES)('should round-trip %j with the session mode on', async (value) => {
        const queryRunner = dataSource.createQueryRunner();

        try {
            await queryRunner.query('SET SESSION sql_mode = CONCAT(@@SESSION.sql_mode, \',NO_BACKSLASH_ESCAPES\')');

            const repository = queryRunner.manager.getRepository(ProjectEntity);
            const project = await repository.save(repository.create({
                name: `project-${randomUUID().slice(0, 8)}`,
                description: value,
                realmId: randomUUID(),
            }));

            const found = await repository.findOneBy({ description: value });

            expect(found?.id).toEqual(project.id);
            expect(found?.description).toEqual(value);
        } finally {
            await queryRunner.release();
        }
    });
});
