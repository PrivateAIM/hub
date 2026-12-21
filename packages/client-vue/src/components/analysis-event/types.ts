/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { AnalysisEvent } from '@privateaim/core-kit';
import type { ListLoadFn, ListMeta, ListSlotLoadInput } from '../../core';

/**
 * The props of every `FAnalysisEvents` slot, shaped like `FEvents`' so a
 * collection view can host either list.
 */
export type AnalysisEventsSlotProps = {
    busy: boolean,
    data: AnalysisEvent[],
    meta: ListMeta<AnalysisEvent>,
    load: ListLoadFn<ListSlotLoadInput>,
    /**
     * The server refused the events (403/404): the caller does not reach
     * the analysis.
     */
    denied: boolean,
};

export type AnalysisEventsSlotsType = {
    default: AnalysisEventsSlotProps,
    header: AnalysisEventsSlotProps,
    body: AnalysisEventsSlotProps,
    footer: AnalysisEventsSlotProps,
};
