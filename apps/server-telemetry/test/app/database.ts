/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { IContainer } from 'eldin';
import type { IModule } from 'orkos';
import { useEntityEventContext } from '@privateaim/server-kit';
import {
    setDataSource,
} from 'typeorm-extension';
import { DataSource } from 'typeorm';
import {
    DataSourceOptionsBuilder,
    DatabaseInjectionKey,
} from '../../src/app/modules/database/index.ts';
import { registerRepositories } from '../../src/app/modules/database/register.ts';
import { EventSubscriber } from '../../src/adapters/database/subscribers/event.ts';

export function createTestDatabaseModule(): IModule {
    return {
        name: 'database',
        dependencies: [],

        async setup(container: IContainer): Promise<void> {
            const optionsBuilder = new DataSourceOptionsBuilder();
            const options = optionsBuilder.buildWithEnv();


            const dataSource = new DataSource(options);

            await dataSource.initialize();
            await dataSource.synchronize();

            setDataSource(dataSource);

            // Subscribers must be pushed after initialize()
            const subscribers = [
                new EventSubscriber(),
            ];

            for (const subscriber of subscribers) {
                subscriber.setEventContext(useEntityEventContext);
            }

            dataSource.subscribers.push(...subscribers);

            container.register(DatabaseInjectionKey.DataSource, { useValue: dataSource });

            registerRepositories(container, dataSource);
        },

        async teardown(container: IContainer): Promise<void> {
            const result = container.tryResolve(DatabaseInjectionKey.DataSource);

            if (result.success && result.data.isInitialized) {
                await result.data.destroy();
            }
        },
    };
}
