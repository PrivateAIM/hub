/*
 * Copyright (c) 2022-2024.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { createLogger } from '@privateaim/server-kit';
import { readMigrationGenerateConnections } from '@privateaim/server-db-kit';
import { defineCommand } from 'citty';
import path from 'node:path';
import {
    createDatabase,
    dropDatabase,
    generateMigration,
    hasDatabase,
    isMigrationPlanEmpty,
    planDatabaseMigrations,
    runDatabaseMigrations,
    undoDatabaseMigration,
} from 'typeorm-extension';
import type { DataSourceOptions } from 'typeorm';
import { DataSource } from 'typeorm';
import { DataSourceOptionsBuilder, MIGRATION_DATABASE_LOCK } from '../../app/modules/database/index.ts';
import { SRC_PATH } from '../../constants.ts';

const MigrationOperation = {
    GENERATE: 'generate',
    REVERT: 'revert',
    STATUS: 'status',
    RUN: 'run',
} as const;

export function defineCLIMigrationCommand() {
    return defineCommand({
        meta: { name: 'migration' },
        args: {
            operation: {
                required: true,
                type: 'positional',
                options: Object.values(MigrationOperation),
                valueHint: Object.values(MigrationOperation).join('|'),
            },
        },
        async setup(context) {
            const logger = createLogger();
            const optionsBuilder = new DataSourceOptionsBuilder();

            const logOptions = (input: DataSourceOptions) => {
                logger.debug(`Type: ${input.type}`);
                logger.debug(`Database: ${input.database}`);

                if (Array.isArray(input.migrations)) {
                    for (let i = 0; i < input.migrations.length; i++) {
                        if (typeof input.migrations[i] === 'string') {
                            logger.debug(`Migration-Directory: ${input.migrations[i]}`);
                        }
                    }
                } else if (typeof input.migrations === 'string') {
                    logger.debug(`Migration-Directory: ${input.migrations}`);
                }
            };

            if (
                context.args.operation === MigrationOperation.REVERT ||
                context.args.operation === MigrationOperation.STATUS ||
                context.args.operation === MigrationOperation.RUN
            ) {
                const options = optionsBuilder.buildWithEnv();

                logOptions(options);

                // Existence only: checkDatabase() also plans the migrations and
                // would refuse a broken history before a revert could repair it.
                // A connection failure reads as "absent" too; createDatabase()
                // then reports it.
                if (!await hasDatabase({ options })) {
                    await createDatabase({
                        options,
                        synchronize: false,
                        ifNotExist: true,
                    });
                }

                const dataSource = new DataSource({
                    ...options,
                    logging: ['error', 'schema', 'migration'],
                });

                try {
                    await dataSource.initialize();

                    if (context.args.operation === MigrationOperation.STATUS) {
                        const plan = await planDatabaseMigrations(dataSource);

                        logger.info(`Executed migrations: ${plan.executed.length}`);

                        if (isMigrationPlanEmpty(plan)) {
                            logger.info('No pending migrations.');
                        }

                        for (const migration of plan.pending) {
                            logger.info(`Pending migration: ${migration.name}`);
                        }
                    } else if (context.args.operation === MigrationOperation.REVERT) {
                        // The lock a booting replica takes, so a CLI run and a
                        // replica never apply (or undo) the chain at once.
                        await undoDatabaseMigration(dataSource, { lock: MIGRATION_DATABASE_LOCK });
                    } else {
                        await runDatabaseMigrations(dataSource, { lock: MIGRATION_DATABASE_LOCK });
                    }
                } finally {
                    if (dataSource.isInitialized) {
                        await dataSource.destroy();
                    }
                }

                process.exit(0);
            }

            const connections = readMigrationGenerateConnections();

            const baseDirectory = path.join(SRC_PATH, 'adapters', 'database', 'migrations');
            const timestamp = Date.now();

            for (const connection of connections) {
                const dataSourceOptions = optionsBuilder.buildWith(connection);

                logOptions(dataSourceOptions);
                logger.info(`Recreating database ${connection.database} on ${connection.type}://${connection.host}:${connection.port}`);

                const directoryPath = path.join(baseDirectory, dataSourceOptions.type);

                await dropDatabase({ options: dataSourceOptions, ifExist: true });
                await createDatabase({ options: dataSourceOptions, synchronize: false });

                const dataSource = new DataSource(dataSourceOptions);

                try {
                    await dataSource.initialize();

                    await dataSource.runMigrations();

                    await generateMigration({
                        dataSource,
                        name: 'Default',
                        directoryPath,
                        timestamp,
                        prettify: true,
                        // follow the connection's schema instead of hard-coding `public`
                        schemaQualified: false,
                    });
                } finally {
                    if (dataSource.isInitialized) {
                        await dataSource.destroy();
                    }
                }
            }

            process.exit(0);
        },
    });
}
