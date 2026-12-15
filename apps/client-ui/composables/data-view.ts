/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { EntityDataView } from '@authup/client-web-components';
import { createCollectionReloader } from '@authup/client-web-components';
import type { Ref } from 'vue';
import { onMounted, watch } from 'vue';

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
