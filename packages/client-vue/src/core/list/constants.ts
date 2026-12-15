/*
 * Copyright (c) 2023-2024.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { SlotName } from '@authup/client-web-components';
import type { InjectionKey } from 'vue';
import type { ListFilterContext, ListSearchContext } from './types';

export enum EntityListSlotName {
    DEFAULT = SlotName.DEFAULT,
    BODY = SlotName.BODY,
    ITEM = SlotName.ITEM,
    ITEM_ACTIONS = SlotName.ITEM_ACTIONS,
    ITEM_ACTIONS_EXTRA = SlotName.ITEM_ACTIONS_EXTRA,
    HEADER = SlotName.HEADER,
    FOOTER = SlotName.FOOTER,
    NO_MORE = SlotName.NO_MORE,
    LOADING = SlotName.LOADING,
}

/**
 * Provided by every list to its subtree, so a search input rendered in the
 * list's slots (FSearch) can own the empty state's reset: it clears its own
 * text and reloads through the same `load` it searches with.
 */
export const ListSearchInjectionKey : InjectionKey<ListSearchContext> = Symbol.for('FListSearch');

/**
 * Filters a page holds outside its list and sends through `query` (a filter
 * panel): the list cannot tell them from the page's scoping, so the page
 * says whether any is active and how to reset them.
 */
export const ListFilterInjectionKey : InjectionKey<ListFilterContext | undefined> = Symbol.for('FListFilter');
