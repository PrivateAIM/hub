/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { isUUID } from '@authup/kit';
import { EntityRepositoryAdapter } from '@privateaim/server-db-kit';
import type { Bucket } from '@privateaim/storage-kit';
import type { Repository } from 'typeorm';
import { BucketEntity } from '../../../../../adapters/database/entities/bucket.ts';
import type { IBucketRepository } from '../../../../../core/entities/index.ts';

export class BucketRepositoryAdapter extends EntityRepositoryAdapter<Bucket> implements IBucketRepository {
    constructor(repository: Repository<Bucket>) {
        super(repository, {
            alias: 'bucket',
            target: BucketEntity,
            entity: 'bucket',
            nameProperty: 'name',
        });
    }

    /** A name shaped like an id is never looked up as a name. */
    override async findOneByIdOrName(id: string): Promise<Bucket | null> {
        return isUUID(id) ? this.findOneById(id) : this.findOneByName(id);
    }
}
