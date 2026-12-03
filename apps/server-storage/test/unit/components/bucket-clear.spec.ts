/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { faker } from '@faker-js/faker';
import { DomainEventName } from '@privateaim/kit';
import { BucketCommand, BucketEvent } from '@privateaim/server-storage-kit';
import { Container } from 'eldin';
import type { DataSource } from 'typeorm';
import {
    afterAll,
    beforeAll,
    describe,
    expect,
    it,
} from 'vitest';
import { BucketEntity, BucketFileEntity } from '../../../src/adapters/database/index.ts';
import { BucketFileSubscriber } from '../../../src/adapters/database/subscribers/bucket-file.ts';
import { BucketClearHandler } from '../../../src/app/components/bucket/handlers/clear/module.ts';
import { DatabaseInjectionKey } from '../../../src/app/modules/database/index.ts';
import { toBucketName } from '../../../src/core/utils/bucket-name.ts';
import { createTestDatabaseModule } from '../../app/database.ts';
import { ConcurrencyRecordingPublisher } from './fakes/concurrency-recording-publisher.ts';
import { FailingRemoveSubscriber } from './fakes/failing-remove-subscriber.ts';
import { FakeStorageAdapter } from '../core/entities/bucket/fake-storage.ts';

describe('components/bucket/clear', () => {
    const module = createTestDatabaseModule();
    const container = new Container();
    const publisher = new ConcurrencyRecordingPublisher();

    let dataSource: DataSource;

    beforeAll(async () => {
        await module.setup(container);
        dataSource = container.resolve(DatabaseInjectionKey.DataSource);

        for (const subscriber of dataSource.subscribers) {
            if (subscriber instanceof BucketFileSubscriber) {
                subscriber.setPublisher(publisher);
            }
        }
    });

    afterAll(async () => {
        await module.teardown(container);
    });

    async function seedBucket(count: number) {
        const bucket = await dataSource.getRepository(BucketEntity).save({
            name: faker.string.alpha(16),
            realmId: faker.string.uuid(),
        });

        const files: Partial<BucketFileEntity>[] = [];

        for (let i = 0; i < count; i++) {
            files.push({
                name: `file-${i}`,
                path: `file-${i}`,
                hash: faker.string.hexadecimal({ length: 64, prefix: '' }),
                actorType: 'user',
                actorId: faker.string.uuid(),
                bucketId: bucket.id,
            });
        }

        await dataSource.getRepository(BucketFileEntity).save(files, { chunk: 50 });

        const storage = new FakeStorageAdapter();
        const bucketName = toBucketName(bucket.id);

        await storage.makeBucket(bucketName);

        for (const file of files) {
            await storage.putObject(bucketName, file.hash, Buffer.from('x'));
        }

        publisher.published = [];
        publisher.maxInFlight = 0;

        return {
            bucket, 
            bucketName, 
            storage, 
        };
    }

    async function clear(id: string, storage: FakeStorageAdapter) {
        const events: [string, unknown][] = [];
        const handler = new BucketClearHandler({ storage });

        await handler.handle({ id }, {
            key: BucketCommand.CLEAR,
            metadata: {},
            handle: async (...input) => {
                events.push([input[0], input[1]]);
            },
        }).catch(() => undefined);

        return events;
    }

    it('should clear a large bucket without starting every file event at once', async () => {
        const count = 250;
        const {
            bucket, 
            bucketName, 
            storage, 
        } = await seedBucket(count);

        const events = await clear(bucket.id, storage);

        const finished = events.find(([key]) => key === BucketEvent.CLEARING_FINISHED);

        expect(finished).toBeDefined();
        expect((finished[1] as { fileIds: string[] }).fileIds).toHaveLength(count);

        expect(await dataSource.getRepository(BucketFileEntity).countBy({ bucketId: bucket.id })).toEqual(0);
        expect(await storage.listObjects(bucketName)).toEqual([]);

        expect(publisher.published.filter((ctx) => ctx.metadata.event === DomainEventName.DELETED))
            .toHaveLength(count);
        expect(publisher.maxInFlight).toBeLessThanOrEqual(100);
    });

    it('should keep every row when a later batch fails', async () => {
        const count = 250;
        const {
            bucket, 
            bucketName, 
            storage, 
        } = await seedBucket(count);

        // core deletes its mirrors by the fileIds of CLEARING_FINISHED, so rows of
        // an earlier batch must not stay removed when the attempt fails.
        const failing = new FailingRemoveSubscriber(150);

        dataSource.subscribers.push(failing);

        try {
            const events = await clear(bucket.id, storage);

            expect(events.map(([key]) => key)).toContain(BucketEvent.CLEARING_FAILED);
            expect(events.map(([key]) => key)).not.toContain(BucketEvent.CLEARING_FINISHED);
        } finally {
            dataSource.subscribers.splice(dataSource.subscribers.indexOf(failing), 1);
        }

        expect(await dataSource.getRepository(BucketFileEntity).countBy({ bucketId: bucket.id })).toEqual(count);
        expect(await storage.listObjects(bucketName)).toHaveLength(count);
    });
});
