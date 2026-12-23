/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { IContainer } from 'eldin';
import type { DataSource } from 'typeorm';
import { BucketEntity } from '../../../adapters/database/entities/bucket.ts';
import { BucketFileEntity } from '../../../adapters/database/entities/bucket-file.ts';
import { BucketRepositoryAdapter } from './repositories/bucket/repository.ts';
import { BucketFileRepositoryAdapter } from './repositories/bucket-file/repository.ts';
import { DatabaseInjectionKey } from './constants.ts';

export function registerRepositories(container: IContainer, dataSource: DataSource): void {
    const bucketRepository = new BucketRepositoryAdapter(dataSource.getRepository(BucketEntity));

    container.register(DatabaseInjectionKey.BucketRepository, { useValue: bucketRepository });

    const bucketFileRepository = new BucketFileRepositoryAdapter(dataSource.getRepository(BucketFileEntity));

    container.register(DatabaseInjectionKey.BucketFileRepository, { useValue: bucketFileRepository });
}
