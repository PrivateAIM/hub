/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { MasterImage } from '@privateaim/core-kit';
import { EntityRepositoryAdapter } from '@privateaim/server-db-kit';
import type { Repository } from 'typeorm';
import { MasterImageEntity } from '../../../../../adapters/database/entities/index.ts';
import type { IMasterImageRepository } from '../../../../../core/index.ts';

export class MasterImageRepositoryAdapter extends EntityRepositoryAdapter<MasterImage> implements IMasterImageRepository {
    constructor(repository: Repository<MasterImage>) {
        super(repository, {
            alias: 'image',
            target: MasterImageEntity,
            entity: 'master image',
        });
    }
}
