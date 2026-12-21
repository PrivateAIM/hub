/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { Event } from '@privateaim/telemetry-kit';
import type { ListLoadFn, ListMeta, ListSlotLoadInput } from '../../core';

/**
 * The props of every `FEvents` slot. Typed, so that authup's
 * `<AEntityCollectionView>` hosting the list reads its rows as events.
 */
export type EventsSlotProps = {
    busy: boolean,
    data: Event[],
    meta: ListMeta<Event>,
    load: ListLoadFn<ListSlotLoadInput>,
    deleted: (item: Event) => void,
};

export type EventsSlotsType = {
    default: EventsSlotProps,
    header: EventsSlotProps,
    body: EventsSlotProps,
    footer: EventsSlotProps,
};
