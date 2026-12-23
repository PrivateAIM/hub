/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { IContainer } from 'eldin';
import type { IModule } from 'orkos';
import { TAGGED_CACHE_MODULE_NAME, useEntityEventContext } from '@privateaim/server-kit';
import {
    createDatabase,
    setDataSource,
    synchronizeDatabaseSchema,
} from 'typeorm-extension';
import { DataSource } from 'typeorm';
import {
    DataSourceOptionsBuilder,
    DatabaseInjectionKey,
    registerQueryCache,
    registerRepositories,
} from '../../src/app/modules/database/index.ts';
import {
    AnalysisBucketFileSubscriber,
    AnalysisBucketSubscriber,
    AnalysisNodeSubscriber,
    AnalysisSubscriber,
    MasterImageGroupSubscriber,
    MasterImageSubscriber,
    NodeSubscriber,
    ProjectNodeSubscriber,
    ProjectSubscriber,
    RegistryProjectSubscriber,
    RegistrySubscriber,
} from '../../src/adapters/database/subscribers/index.ts';

export function createTestDatabaseModule(): IModule {
    return {
        name: 'database',
        dependencies: [
            { name: TAGGED_CACHE_MODULE_NAME, optional: true },
        ],

        async setup(container: IContainer): Promise<void> {
            const optionsBuilder = new DataSourceOptionsBuilder();
            let options = optionsBuilder.buildWithEnv();

            // One database PER vitest worker. Spec files run in parallel across
            // workers but sequentially within one, so this is what isolates the
            // suites from each other: with a single shared database, any suite
            // mutating global state races every other — e.g. a spec creating a
            // registry makes `NodeService.create`'s default-registry fallback
            // auto-connect the bare nodes of concurrently running suites, and
            // deleting it again mid-flight fails their inserts on the
            // nodes -> registries FK. sqlite needs no suffix (`:memory:` is
            // already per data source).
            if (options.type === 'mysql' || options.type === 'postgres') {
                const workerId = process.env.VITEST_POOL_ID ?? process.env.VITEST_WORKER_ID;

                if (workerId) {
                    options = {
                        ...options,
                        database: `${options.database}_${workerId}`,
                    };
                }

                // The per-worker database is this worker's alone (the suite's
                // own `app_core` base, see `provideDatabase`, plus its pool id),
                // so this check-then-create cannot race another process.
                await createDatabase({
                    options,
                    ifNotExist: true,
                    synchronize: false,
                });
            }

            const dataSource = new DataSource(options);

            await dataSource.initialize();
            await dataSource.synchronize();

            setDataSource(dataSource);

            container.register(DatabaseInjectionKey.DataSource, { useValue: dataSource });

            const subscribers = [
                new NodeSubscriber(),
                new AnalysisSubscriber(),
                new AnalysisBucketFileSubscriber(),
                new AnalysisNodeSubscriber(),
                new AnalysisBucketSubscriber(),
                new MasterImageSubscriber(),
                new MasterImageGroupSubscriber(),
                new ProjectSubscriber(),
                new ProjectNodeSubscriber(),
                new RegistrySubscriber(),
                new RegistryProjectSubscriber(),
            ];

            for (const subscriber of subscribers) {
                subscriber.setEventContext(useEntityEventContext);
            }

            dataSource.subscribers.push(...subscribers);

            registerRepositories(container, dataSource, registerQueryCache(container, dataSource));
        },

        async teardown(container: IContainer): Promise<void> {
            const result = container.tryResolve(DatabaseInjectionKey.DataSource);

            if (result.success && result.data.isInitialized) {
                await result.data.destroy();
            }
        },
    };
}

export function createTestDatabaseModuleForSetup(): IModule {
    return {
        name: 'database',
        dependencies: [],

        async setup(): Promise<void> {
            const optionsBuilder = new DataSourceOptionsBuilder();
            const options = optionsBuilder.buildWithEnv();


            const dataSource = new DataSource(options);

            await dataSource.initialize();

            await synchronizeDatabaseSchema(dataSource);
            await dataSource.synchronize();
            await dataSource.destroy();
        },
    };
}
