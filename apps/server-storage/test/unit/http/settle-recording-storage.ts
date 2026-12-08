/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { Readable } from 'node:stream';
import { FakeStorageAdapter } from '../core/entities/bucket/fake-storage.ts';

export /**
 * Records how each storage write ended: a write still open after the
 * request failed is a leaked upload.
 */
class SettleRecordingStorageAdapter extends FakeStorageAdapter {
    settled: ('fulfilled' | 'rejected')[] = [];

    protected startedResolvers = Promise.withResolvers<void>();

    /** Settles once a storage write began. */
    get started(): Promise<void> {
        return this.startedResolvers.promise;
    }

    override async putObject(bucket: string, key: string, data: Buffer | Readable): Promise<void> {
        this.startedResolvers.resolve();

        try {
            await super.putObject(bucket, key, data);
            this.settled.push('fulfilled');
        } catch (e) {
            this.settled.push('rejected');

            throw e;
        }
    }
}
