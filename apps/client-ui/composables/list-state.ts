/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { onMounted, ref } from 'vue';
import type { ListState } from './types';

/**
 * Whether a list has an answer to show. Only a completed load sets the total.
 * A load that failed on the server is repeated by the browser, so both render
 * it as still loading.
 */
export function useListState() {
    const mounted = ref(false);

    onMounted(() => {
        mounted.value = true;
    });

    const isLoaded = (list: ListState) => typeof list.meta.total === 'number';
    const isBusy = (list: ListState) => list.busy || (!mounted.value && !isLoaded(list));

    return { isBusy, isLoaded };
}
