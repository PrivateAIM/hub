/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { RegistryProject } from '@privateaim/core-kit';
import { EntityRepositoryAdapter } from '@privateaim/server-db-kit';
import type { Repository } from 'typeorm';
import { RegistryProjectEntity } from '../../../../../adapters/database/entities/index.ts';
import type { IRegistryProjectRepository } from '../../../../../core/index.ts';

export class RegistryProjectRepositoryAdapter extends EntityRepositoryAdapter<RegistryProject> implements IRegistryProjectRepository {
    constructor(repository: Repository<RegistryProject>) {
        super(repository, {
            alias: 'registryProject',
            target: RegistryProjectEntity,
            entity: 'registry project',
        });
    }

    async findOneWithSecret(id: string): Promise<RegistryProject | null> {
        const qb = this.repository.createQueryBuilder('registryProject')
            .addSelect(['registryProject.accountSecret'])
            .where('registryProject.id = :id', { id });

        return qb.getOne();
    }
}
