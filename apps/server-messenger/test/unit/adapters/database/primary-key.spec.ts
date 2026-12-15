/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { isUUID } from '@authup/kit';
import { MessagePartyKind } from '@privateaim/messenger-kit';
import { randomUUID } from 'node:crypto';
import { DataSource } from 'typeorm';
import type { Repository } from 'typeorm';
import {
    afterAll,
    beforeAll,
    beforeEach,
    describe,
    expect,
    it,
} from 'vitest';
import { MessageEntity } from '../../../../src/adapters/database/entities/message.ts';
import { DataSourceOptionsBuilder } from '../../../../src/app/modules/database/index.ts';

function buildMessage(id?: string) {
    return {
        ...(id ? { id } : {}),
        senderType: MessagePartyKind.CLIENT,
        senderId: randomUUID(),
        recipientType: MessagePartyKind.CLIENT,
        recipientId: randomUUID(),
        data: 'foo',
        metadata: null,
        expiresAt: new Date(Date.now() + 60_000).toISOString(),
    };
}

function expectUUIDv7(id: string) {
    expect(isUUID(id)).toBe(true);
    expect(id[14]).toBe('7');
}

describe('adapters/database (UUIDv7 primary keys)', () => {
    let dataSource: DataSource;
    let repository: Repository<MessageEntity>;

    beforeAll(async () => {
        dataSource = new DataSource({
            ...new DataSourceOptionsBuilder().buildWith({ type: 'better-sqlite3', database: ':memory:' }),
            synchronize: true,
        });
        await dataSource.initialize();
        repository = dataSource.getRepository(MessageEntity);
    });

    beforeEach(async () => {
        await repository.clear();
    });

    afterAll(async () => {
        await dataSource.destroy();
    });

    it('mints a v7 id on save() and stores it', async () => {
        const entity = await repository.save(repository.create(buildMessage()));

        expectUUIDv7(entity.id);
        expect((await repository.find()).map((row) => row.id)).toEqual([entity.id]);
    });

    it('mints ascending ids in the order of a bulk save()', async () => {
        const entities = await repository.save(Array.from({ length: 5 }, () => repository.create(buildMessage())));
        const ids = entities.map((entity) => entity.id);

        ids.forEach(expectUUIDv7);
        expect([...ids].sort()).toEqual(ids);
    });

    it('mints distinct v7 ids on a bulk insert()', async () => {
        await repository.insert([buildMessage(), buildMessage()]);

        const ids = (await repository.find()).map((row) => row.id);

        ids.forEach(expectUUIDv7);
        expect(new Set(ids).size).toBe(2);
    });

    it('keeps an id the caller set', async () => {
        const id = randomUUID();

        await repository.save(repository.create(buildMessage(id)));

        expect((await repository.find()).map((row) => row.id)).toEqual([id]);
    });
});
