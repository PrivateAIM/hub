/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { EntityEventPublishOptions, IEntityEventPublisher } from '@privateaim/server-kit';

/**
 * Records every entity event and how many publishes are in flight at once.
 * Each publish stays open for a macrotask, so publishes started together
 * overlap, as they do on a broker that opens one channel per message.
 */
export class FakeEntityEventPublisher implements IEntityEventPublisher {
    inFlight = 0;

    maxInFlight = 0;

    published: EntityEventPublishOptions[] = [];

    async publish(ctx: EntityEventPublishOptions): Promise<void> {
        this.inFlight++;
        this.maxInFlight = Math.max(this.maxInFlight, this.inFlight);

        await new Promise((resolve) => {
            setTimeout(resolve, 0);
        });

        this.published.push(ctx);
        this.inFlight--;
    }

    async safePublish(ctx: EntityEventPublishOptions): Promise<void> {
        await this.publish(ctx);
    }

    clear(): void {
        this.published = [];
        this.maxInFlight = 0;
    }
}
