/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type {
    EntityCollectionView,
    EntityCollectionViewFilterKey,
    EntityCollectionViewFilterValues,
    EntityCollectionViewFilters,
    EntityCollectionViewOptions,
} from '@authup/client-web-components';
import { createCollectionReloader, useEntityCollectionView } from '@authup/client-web-components';
import { ListFilterInjectionKey } from '@privateaim/client-vue';
import { ProjectNodeApprovalStatus } from '@privateaim/core-kit';
import type { ICondition } from '@rapiq/core';
import { eq } from '@rapiq/core';
import type { FilterState, FilterStateSchema, FilterStore } from '@vuecs/filters';
import { isClientErrorWithStatusCode } from 'hapic';
import type { Ref } from 'vue';
import {
    computed,
    onMounted,
    onScopeDispose,
    provide,
    watch,
} from 'vue';
import { buildEnumOptions } from '../utils';
import { useToast } from './toast';

function isFilterKeyList(input: EntityCollectionViewFilters) : input is readonly string[] {
    return Array.isArray(input);
}

/**
 * authup's `useEntityCollectionView`, also telling the page's list about the
 * filter panel: an empty result then reads "no results" with a reset, not
 * "No nodes yet".
 */
export function useCollectionView<const K extends string>(
    options: EntityCollectionViewOptions<readonly K[]>,
    source?: FilterStore,
) : EntityCollectionView<K>;
export function useCollectionView<const S extends FilterStateSchema>(
    options: EntityCollectionViewOptions<S>,
    source?: FilterStore,
) : EntityCollectionView<EntityCollectionViewFilterKey<S>, EntityCollectionViewFilterValues<S>>;
export function useCollectionView(
    options: EntityCollectionViewOptions<EntityCollectionViewFilters>,
    source?: FilterStore,
) : EntityCollectionView<string, Record<string, unknown>> {
    // The two overloads of useEntityCollectionView, one per form of the keys.
    const view : EntityCollectionView<string, Record<string, unknown>> = isFilterKeyList(options.filters) ?
        useEntityCollectionView({ ...options, filters: options.filters }, source) :
        useEntityCollectionView({ ...options, filters: options.filters }, source);

    provide(ListFilterInjectionKey, { active: view.filter.active, reset: view.filter.reset });

    return view;
}

type CollectionList = {
    busy?: boolean,
    load: (input: any) => Promise<void>,
};

export function isCollectionList(input: object) : input is CollectionList {
    return 'load' in input && typeof input.load === 'function';
}

/**
 * Reads the shown page of a list again, one reload at a time. A failure is
 * told once and keeps the rows.
 */
export function useCollectionReload(
    view: Pick<EntityCollectionView<string>, 'pagination'>,
    list: () => CollectionList | null,
    hold: () => boolean = () => false,
) : () => Promise<boolean> {
    const { pagination } = view;

    // it waits for a busy list, which one that is gone may stay forever
    let disposed = false;

    onScopeDispose(() => {
        disposed = true;
    });

    const load = createCollectionReloader(
        () => (disposed ? null : list()),
        hold,
        () => ({ limit: pagination.limit.value, offset: pagination.offset.value }),
    );

    const toast = useToast();

    // a lasting failure is reported once, not on every reload
    let reported = false;

    // Vue hands the rejection of a hook or watcher to the error page
    return async () => {
        try {
            const loaded = await load();

            // a superseded reload says nothing about the server
            if (loaded) {
                reported = false;
            }

            return loaded;
        } catch (e) {
            if (!reported && !isClientErrorWithStatusCode(e, 403)) {
                reported = true;
                toast.show({ variant: 'warning', body: 'The list could not be loaded, so it may show outdated entries.' });
            }

            return false;
        }
    };
}

/**
 * Loads a list whenever the query or the page of its collection view changes.
 *
 * For the lists `<AEntityCollectionView>` cannot host: it passes a fixed set
 * of props to the list, so a list with props of its own renders the filter
 * panel and the sort bar itself.
 *
 * `loadOnSetup` is the list's prop: a page named in the URL is loaded once
 * mounted, instead of page 1 first. `reload` re-applies the filters, e.g. once
 * a row changed the status the list is filtered by.
 */
export function useCollectionViewList(
    view: Pick<EntityCollectionView<string>, 'pagination'>,
    query: Ref<unknown>,
    list: Readonly<Ref<unknown>>,
) : { loadOnSetup: boolean, reload: () => Promise<boolean> } {
    const { pagination } = view;

    const reload = useCollectionReload(view, () => list.value as CollectionList | null);

    const loadOnSetup = pagination.page.value <= 1;

    if (!loadOnSetup) {
        onMounted(() => reload());
    }

    // flush: 'post' - the list reads its `query` prop inside load(), and the
    // prop is updated only once this component re-rendered.
    watch([query, pagination.page], () => reload(), { flush: 'post' });

    return { loadOnSetup, reload };
}

const APPROVAL_PENDING = 'pending';
const APPROVAL_ANY = 'any';

/**
 * The approval status filter of an inbox (incoming projects and analyses).
 *
 * The page opens on what needs a decision: "pending" is the absent value in
 * the URL (an unknown one reads the same), and the select's empty "any" is
 * spelled out.
 */
export function useApprovalFilter<K extends string>(
    filter: Pick<FilterState<K>, 'values' | 'set'>,
    key: K,
) {
    // projects and analyses share the approval vocabulary
    const options = [
        { value: APPROVAL_PENDING, label: 'Pending' },
        ...buildEnumOptions(ProjectNodeApprovalStatus),
    ];

    const value = computed<string>({
        get: () => {
            const current = filter.values.value[key] as string;

            if (current === APPROVAL_ANY) {
                return '';
            }

            return options.find((el) => el.value === current)?.value ?? APPROVAL_PENDING;
        },
        set: (next) => {
            void filter.set({ [key]: next === APPROVAL_PENDING ? '' : next || APPROVAL_ANY } as Partial<Record<K, string>>);
        },
    });

    const condition = computed<ICondition | undefined>(() => {
        if (!value.value) {
            return undefined;
        }

        // an undecided assignment has no approval status
        return eq('approvalStatus', value.value === APPROVAL_PENDING ? null : value.value);
    });

    return {
        condition, 
        options, 
        value, 
    };
}
