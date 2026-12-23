/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { FakeEntityRepository } from '@privateaim/server-test-kit';
import type { BucketFile } from '@privateaim/storage-kit';
import type { IBucketFileRepository } from '../../../../../src/core/entities/index.ts';

export class FakeBucketFileRepository extends FakeEntityRepository<BucketFile> implements IBucketFileRepository {
    async findOneWithBucket(id: string): Promise<BucketFile | null> {
        return this.findOneById(id);
    }
}
