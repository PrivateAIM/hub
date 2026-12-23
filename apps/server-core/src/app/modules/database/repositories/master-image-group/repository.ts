/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { MasterImageGroup } from '@privateaim/core-kit';
import { EntityRepositoryAdapter } from '@privateaim/server-db-kit';
import type { Repository } from 'typeorm';
import { MasterImageGroupEntity } from '../../../../../adapters/database/entities/index.ts';
import type { IMasterImageGroupRepository } from '../../../../../core/index.ts';

export class MasterImageGroupRepositoryAdapter extends EntityRepositoryAdapter<MasterImageGroup> implements IMasterImageGroupRepository {
    constructor(repository: Repository<MasterImageGroup>) {
        super(repository, {
            alias: 'imageGroup',
            target: MasterImageGroupEntity,
            entity: 'master image group',
        });
    }
}
