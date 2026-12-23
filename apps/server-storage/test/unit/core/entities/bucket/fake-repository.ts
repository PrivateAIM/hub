/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { Bucket } from '@privateaim/storage-kit';
import type { IBucketRepository } from '../../../../../src/core/entities/bucket/types.ts';
import { FakeEntityRepository } from '@privateaim/server-test-kit';

export class FakeBucketRepository extends FakeEntityRepository<Bucket> implements IBucketRepository {
    /**
     * The update validator mounts no field, so a merged row would equal the
     * stored one: the stamp tells them apart.
     */
    override merge(entity: Bucket, data: Partial<Bucket>): Bucket {
        return super.merge(entity, { ...data, updatedAt: new Date().toISOString() });
    }
}
