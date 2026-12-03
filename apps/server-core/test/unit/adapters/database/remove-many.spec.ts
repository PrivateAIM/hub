/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { faker } from '@faker-js/faker';
import { DomainEventName } from '@privateaim/kit';
import { BaseSubscriber } from '@privateaim/server-db-kit';
import { FakeEntityEventPublisher } from '@privateaim/server-test-kit';
import type { DataSource } from 'typeorm';
import {
    afterAll,
    beforeAll,
    describe,
    expect,
    it,
} from 'vitest';
import { DatabaseInjectionKey } from '../../../../src/app/modules/database/index.ts';
import type { INodeRepository } from '../../../../src/core/index.ts';
import { createTestDatabaseApplication } from '../../../app/index.ts';

/**
 * removeMany() publishes an entity event per row from the subscribers, and
 * typeorm starts all of one remove() call's hooks at once: thousands of rows
 * exhausted the broker's channels (#2100). The adapters chunk the removal
 * inside one transaction.
 */
describe('repository removeMany', () => {
    const suite = createTestDatabaseApplication();
    const publisher = new FakeEntityEventPublisher();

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

    it('should remove many rows without starting every entity event at once', async () => {
        const realmId = faker.string.uuid();
        const count = 250;

        for (let i = 0; i < count; i++) {
            await nodeRepository.save(nodeRepository.create({
                name: faker.string.alpha({ length: 16, casing: 'lower' }),
                realmId,
            }));
        }

        const nodes = await nodeRepository.findManyBy({ realmId });

        expect(nodes).toHaveLength(count);

        publisher.clear();

        await nodeRepository.removeMany(nodes);

        expect(await nodeRepository.findManyBy({ realmId })).toHaveLength(0);
        expect(publisher.published.filter((ctx) => ctx.metadata.event === DomainEventName.DELETED))
            .toHaveLength(count);
        expect(publisher.maxInFlight).toBeLessThanOrEqual(100);
    });
});
