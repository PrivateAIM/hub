/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { EntityDataView } from '@authup/client-web-components';
import { createCollectionReloader } from '@authup/client-web-components';
import { ProjectNodeApprovalStatus } from '@privateaim/core-kit';
import type { ICondition } from '@rapiq/core';
import { eq } from '@rapiq/core';
import type { FilterState } from '@vuecs/filters';
import type { Ref } from 'vue';
import { computed, onMounted, watch } from 'vue';
import { buildEnumOptions } from '../utils';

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
 * Returns the list's `loadOnSetup`: a page named in the URL is loaded once
 * mounted, instead of page 1 first.
 */
export function useDataViewList(
    view: Pick<EntityDataView<string, any>, 'pagination'>,
    query: Ref<unknown>,
    list: Readonly<Ref<unknown>>,
) : boolean {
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

    return loadOnSetup;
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
