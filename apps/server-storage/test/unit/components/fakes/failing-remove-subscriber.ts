/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { EntitySubscriberInterface } from 'typeorm';
import { BucketFileEntity } from '../../../../src/adapters/database/index.ts';

/**
 * Fails the removal of the n-th bucket file it sees.
 */
export class FailingRemoveSubscriber implements EntitySubscriberInterface<BucketFileEntity> {
    protected seen = 0;

    constructor(protected readonly failAt: number) {}

    listenTo() {
        return BucketFileEntity;
    }

    beforeRemove(): void {
        this.seen++;

        if (this.seen === this.failAt) {
            throw new Error('remove failed');
        }
    }
}
