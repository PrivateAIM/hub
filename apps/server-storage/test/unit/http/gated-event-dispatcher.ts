/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { BucketFileEvent, BucketFileEventDispatcher } from '@privateaim/server-storage-kit';
import type { DispatchResult } from 'hubwire';
import { MemoryMessageBusDriver, MessageBus } from 'hubwire';

export /**
 * Holds the create handler at CREATION_STARTED until `gate` settles, so the
 * file stream can fail before the handler copies it.
 */
class GatedEventDispatcher extends BucketFileEventDispatcher {
    protected gate: Promise<unknown>;

    constructor(gate: Promise<unknown>) {
        super({ messageBus: new MessageBus({ driver: new MemoryMessageBusDriver() }) });

        this.gate = gate;
    }

    override async dispatch(
        key: string,
        data: Record<string, any>,
        metadata?: Record<string, any>,
    ): Promise<DispatchResult> {
        if (key === BucketFileEvent.CREATION_STARTED) {
            await this.gate;
        }

        return super.dispatch(key, data, metadata);
    }
}
