/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { AnalysisBucket } from '@privateaim/core-kit';
import { EntityRepositoryAdapter } from '@privateaim/server-db-kit';
import type { Repository } from 'typeorm';
import { AnalysisBucketEntity } from '../../../../../adapters/database/entities/index.ts';
import type { IAnalysisBucketRepository } from '../../../../../core/index.ts';

export class AnalysisBucketRepositoryAdapter extends EntityRepositoryAdapter<AnalysisBucket> implements IAnalysisBucketRepository {
    constructor(repository: Repository<AnalysisBucket>) {
        super(repository, {
            alias: 'analysisBucket',
            target: AnalysisBucketEntity,
            entity: 'analysis bucket',
        });
    }
}
