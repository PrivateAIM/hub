/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { EntityDataView } from '@authup/client-web-components';
import { createCollectionReloader, useEntityDataView } from '@authup/client-web-components';
import { ListFilterInjectionKey } from '@privateaim/client-vue';
import { ProjectNodeApprovalStatus } from '@privateaim/core-kit';
import type { ICondition } from '@rapiq/core';
import { eq } from '@rapiq/core';
import type { FilterState } from '@vuecs/filters';
import type { Ref } from 'vue';
import {
    computed,
    onMounted,
    provide,
    watch,
} from 'vue';
import { buildEnumOptions } from '../utils';

/**
 * authup's `useEntityDataView`, also telling the page's list about the filter
 * panel: an empty result then reads "no results" with a reset, not
 * "No nodes yet".
 */
export const useDataView : typeof useEntityDataView = (options: any, source?: any) => {
    const view = useEntityDataView(options, source);

    provide(ListFilterInjectionKey, { active: view.filter.active, reset: view.filter.reset });

    return view as any;
};

type DataViewList = {
    busy?: boolean,
    load: (input: any) => Promise<void>,
};

/**
 * Loads a list whenever the query or the page of its data view changes.
 *
 * For the lists `<AEntityDataView>` cannot host: it passes a fixed set of
 * props and renders a table, so a list with props of its own or with cards
 * renders the filter panel and the sort bar itself.
 *
 * `loadOnSetup` is the list's prop: a page named in the URL is loaded once
 * mounted, instead of page 1 first. `reload` re-applies the filters, e.g. once
 * a row changed the status the list is filtered by.
 */
export function useDataViewList(
    view: Pick<EntityDataView<string, any>, 'pagination'>,
    query: Ref<unknown>,
    list: Readonly<Ref<unknown>>,
) : { loadOnSetup: boolean, reload: () => Promise<boolean> } {
    const { pagination } = view;

    const reload = createCollectionReloader(
        () => list.value as DataViewList | null,
        () => false,
        () => ({ limit: pagination.limit.value, offset: pagination.offset.value }),
    );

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
