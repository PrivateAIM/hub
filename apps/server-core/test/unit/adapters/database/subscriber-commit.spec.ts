/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { randomUUID } from 'node:crypto';
import { DomainType } from '@privateaim/core-kit';
import { DomainEventName } from '@privateaim/kit';
import { BaseSubscriber } from '@privateaim/server-db-kit';
import { FakeEntityEventPublisher } from '@privateaim/server-test-kit';
import type { DataSource, EntityManager } from 'typeorm';
import {
    afterAll,
    beforeAll,
    beforeEach,
    describe,
    expect,
    it,
} from 'vitest';
import { NodeEntity } from '../../../../src/adapters/database/index.ts';
import { DatabaseInjectionKey } from '../../../../src/app/modules/database/index.ts';
import { createTestDatabaseApplication } from '../../../app/index.ts';

/**
 * A subscriber event raised inside a transaction is published when the
 * outermost transaction commits, and dropped when the (savepoint)
 * transaction it was raised in rolls back.
 */
describe('subscriber events and transactions', () => {
    const suite = createTestDatabaseApplication();
    const publisher = new FakeEntityEventPublisher();
    const realmId = randomUUID();

    let dataSource: DataSource;

    beforeAll(async () => {
        await suite.setup();
        dataSource = suite.container.resolve(DatabaseInjectionKey.DataSource);

        for (const subscriber of dataSource.subscribers) {
            if (subscriber instanceof BaseSubscriber) {
                subscriber.setPublisher(publisher);
            }
        }
    });

    afterAll(async () => {
        await suite.teardown();
    });

    beforeEach(() => {
        publisher.clear();
    });

    const createNode = (manager: EntityManager) => {
        const repository = manager.getRepository(NodeEntity);

        return repository.save(repository.create({ name: `node-${randomUUID().slice(0, 8)}`, realmId }));
    };

    const createdIds = () => publisher.published
        .filter((ctx) => ctx.metadata.event === DomainEventName.CREATED && ctx.metadata.refType === DomainType.NODE)
        .map((ctx) => ctx.metadata.refId);

    it('should publish only after the transaction committed', async () => {
        let insideTransaction: string[] = [];

        const node = await dataSource.transaction(async (manager) => {
            const created = await createNode(manager);

            insideTransaction = createdIds();

            return created;
        });

        expect(insideTransaction).toEqual([]);
        expect(createdIds()).toEqual([node.id]);
    });

    it('should publish nothing when the transaction rolls back', async () => {
        await expect(dataSource.transaction(async (manager) => {
            await createNode(manager);

            throw new Error('rolled back');
        })).rejects.toThrow('rolled back');

        expect(createdIds()).toEqual([]);
    });

    it('should drop the events of a rolled-back savepoint and keep the others', async () => {
        let inner: string | undefined;

        const outer = await dataSource.transaction(async (manager) => {
            const created = await createNode(manager);

            await expect(manager.transaction(async (nested) => {
                inner = (await createNode(nested)).id;

                throw new Error('savepoint rolled back');
            })).rejects.toThrow('savepoint rolled back');

            return created;
        });

        expect(inner).toBeDefined();
        expect(createdIds()).toEqual([outer.id]);
    });

    it('should drop the events of a released savepoint when the outer transaction rolls back', async () => {
        await expect(dataSource.transaction(async (manager) => {
            await manager.transaction((nested) => createNode(nested));

            throw new Error('rolled back');
        })).rejects.toThrow('rolled back');

        expect(createdIds()).toEqual([]);
    });
});
