/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { DomainEventName } from '@privateaim/kit';
import type {
    EntityEventDestinations,
    EntityEventDestinationsFn,
    EntityEventMetadata,
    IEntityEventPublisher,
    ObjectLiteral,
} from '@privateaim/server-kit';

export type SubscriberPublishPayload<T> = {
    type: `${DomainEventName}`,
    data: T,
    dataPrevious?: T,
    metadata?: Partial<EntityEventMetadata>,
};

export type BaseSubscriberContext<
    RECORD extends ObjectLiteral = ObjectLiteral,
> = {
    refType: string,
    destinations: EntityEventDestinations | EntityEventDestinationsFn<RECORD>,
    publisher?: IEntityEventPublisher,
};

export type SubscriberPendingEvent<T> = {
    /**
     * Transaction depth the event was raised at (1 = outermost).
     */
    depth: number,
    payload: SubscriberPublishPayload<T>,
};
