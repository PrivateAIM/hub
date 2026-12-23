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
 * typeorm starts the subscriber hooks of every row of a bulk write at once: an
 * event published from the hook would open a broker channel per row, and
 * thousands exhausted them (#2100).
 */
describe('repository bulk writes', () => {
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

    it('should save and remove many rows and publish their events one at a time', async () => {
        const realmId = faker.string.uuid();
        const count = 20;

        publisher.clear();

        await nodeRepository.saveMany(Array.from({ length: count }, () => nodeRepository.create({
            name: faker.string.alpha({ length: 16, casing: 'lower' }),
            realmId,
        })));

        expect(publisher.published.filter((ctx) => ctx.metadata.event === DomainEventName.CREATED))
            .toHaveLength(count);
        expect(publisher.maxInFlight).toBe(1);

        const nodes = await nodeRepository.findManyBy({ realmId });

        expect(nodes).toHaveLength(count);

        publisher.clear();

        await nodeRepository.removeMany(nodes);

        expect(await nodeRepository.findManyBy({ realmId })).toHaveLength(0);
        expect(publisher.published.filter((ctx) => ctx.metadata.event === DomainEventName.DELETED))
            .toHaveLength(count);
        expect(publisher.maxInFlight).toBe(1);
    });
});
