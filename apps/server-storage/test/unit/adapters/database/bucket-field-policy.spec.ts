/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { randomUUID } from 'node:crypto';
import { createAuthorizationEvaluator } from '@authup/access';
import { EntityNotFoundError } from '@privateaim/errors';
import { PermissionName } from '@privateaim/kit';
import {
    afterAll,
    beforeAll,
    describe,
    expect,
    it,
} from 'vitest';
import { BucketEntity } from '../../../../src/adapters/database/entities/bucket.ts';
import { BucketRepositoryAdapter } from '../../../../src/app/modules/database/repositories/bucket/repository.ts';
import type { StorageRequester } from '../../../../src/core/capability/types.ts';
import { BucketService } from '../../../../src/core/entities/bucket/service.ts';
import { createTestSuite } from '../../../utils/index.ts';
import { FakeBucketDispatcher } from '../../core/entities/bucket/fake-dispatcher.ts';
import { FakeStorageAdapter } from '../../core/entities/bucket/fake-storage.ts';

// An attribute-names policy on the grant decides the fields a bucket shows,
// not whether it is read. Needs the database: the fake ignores projections.

const OWN_REALM = randomUUID();
const FOREIGN_REALM = randomUUID();

/** A user whose BUCKET_UPDATE grant withholds `withheld`, on authup's own evaluator. */
async function createRequester(scope: 'any' | 'own', withheld: string, id: string = randomUUID()): Promise<StorageRequester> {
    const identity = {
        id,
        type: 'user' as const,
        realmId: OWN_REALM,
        realmName: 'own',
    };

    return {
        type: 'actor',
        actor: {
            identity,
            realm: { id: OWN_REALM, name: 'own' },
            permissionEvaluator: await createAuthorizationEvaluator({
                catalog: {
                    permissions: [{
                        name: PermissionName.BUCKET_UPDATE,
                        realmId: null,
                        clientId: null,
                        decisionStrategy: null,
                        policies: ['binding'],
                    }],
                    policies: {
                        binding: { type: 'permissionBinding' },
                        withhold: {
                            type: 'attributeNames', 
                            invert: true, 
                            names: [withheld], 
                        },
                    },
                },
                identity,
                grants: [{
                    name: PermissionName.BUCKET_UPDATE,
                    realm_scope: scope,
                    policies: ['withhold'],
                }],
            }),
        },
    };
}

describe('attribute-names policies on a bucket read', () => {
    const suite = createTestSuite();
    const ownerId = randomUUID();

    let service: BucketService;
    let own: BucketEntity;
    let foreign: BucketEntity;
    let owned: BucketEntity;

    beforeAll(async () => {
        await suite.up();

        const repository = suite.dataSource.getRepository(BucketEntity);
        const seed = (realmId: string, actorId: string) => repository.save(repository.create({
            name: `bucket-${randomUUID().slice(0, 8)}`,
            region: 'eu',
            realmId,
            actorType: 'user',
            actorId,
        }));

        own = await seed(OWN_REALM, randomUUID());
        foreign = await seed(FOREIGN_REALM, randomUUID());
        owned = await seed(FOREIGN_REALM, ownerId);

        service = new BucketService({
            repository: new BucketRepositoryAdapter(repository),
            dispatcher: new FakeBucketDispatcher(),
            storage: new FakeStorageAdapter(),
        });
    });

    afterAll(async () => {
        await suite.down();
    });

    const list = (requester: StorageRequester, filter: Record<string, any> = {}) => service.getMany(
        { filter: { id: [own.id, foreign.id, owned.id].join(','), ...filter } },
        requester,
    );

    it('lists the reached buckets without the withheld field, an owned one with it', async () => {
        const { data, meta } = await list(await createRequester('any', 'region', ownerId));
        const region = (id: string) => data.find((row) => row.id === id)?.region;

        expect(data.map((row) => row.id).sort()).toEqual([own.id, foreign.id, owned.id].sort());
        expect(meta.total).toBe(3);
        expect(region(own.id)).toBeUndefined();
        expect(region(foreign.id)).toBeUndefined();
        expect(region(owned.id)).toBe('eu');
    });

    it('keeps the realm scope of the grant', async () => {
        const { data, meta } = await list(await createRequester('own', 'region', ownerId));

        expect(data.map((row) => row.id).sort()).toEqual([own.id, owned.id].sort());
        expect(meta.total).toBe(2);
    });

    it('reaches only owned buckets when a filter key is withheld', async () => {
        const requester = await createRequester('any', 'name', ownerId);

        expect((await list(requester, { name: own.name })).data).toEqual([]);
        expect((await list(requester, { name: owned.name })).data.map((row) => row.id)).toEqual([owned.id]);
    });

    it('answers a record read like the list', async () => {
        const requester = await createRequester('own', 'region');

        for (const query of [{}, { fields: 'id,name,region' }]) {
            const row = await service.getOne(own.id, query, requester);

            expect(row.name).toBe(own.name);
            expect(row.region).toBeUndefined();
        }

        await expect(service.getOne(foreign.id, {}, requester)).rejects.toThrow(EntityNotFoundError);
    });

    it('reaches no content of a bucket it may not see as a whole', async () => {
        await expect(service.getOne(own.id, undefined, await createRequester('any', 'region'))).rejects.toThrow(EntityNotFoundError);
    });
});
