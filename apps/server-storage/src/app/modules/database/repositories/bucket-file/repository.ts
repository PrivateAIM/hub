/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { EntityRepositoryAdapter } from '@privateaim/server-db-kit';
import type { BucketFile } from '@privateaim/storage-kit';
import type { Repository } from 'typeorm';
import { BucketFileEntity } from '../../../../../adapters/database/entities/bucket-file.ts';
import type { IBucketFileRepository } from '../../../../../core/entities/index.ts';

export class BucketFileRepositoryAdapter extends EntityRepositoryAdapter<BucketFile> implements IBucketFileRepository {
    constructor(repository: Repository<BucketFile>) {
        super(repository, {
            alias: 'bucketFile',
            target: BucketFileEntity,
            entity: 'bucket file',
        });
    }

    async findOneWithBucket(id: string): Promise<BucketFile | null> {
        return this.repository.findOne({ where: { id }, relations: { bucket: true } });
    }
}
