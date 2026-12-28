/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { injectHydrationStore, isServerRuntime } from '@authup/client-web-kit';
import type { NavigationItem } from '@vuecs/navigation';
import type { ShallowRef, WatchSource } from 'vue';
import { onServerPrefetch, shallowRef, watch } from 'vue';

type NavigationItemsContext = {
    /** Identity of the navigation in the hydration payload. */
    key: string,
    resolve: () => Promise<NavigationItem[]>,
    /** Sources that change what `resolve` answers. */
    watch: WatchSource[],
};

/**
 * Asynchronously resolved items for `<VCNavItems :data>`, present in the
 * server-rendered HTML and in the browser's first render.
 *
 * An async resolver passed to `<VCNavItems>` itself is not awaited by the
 * server render, so the navigation would be missing from the HTML.
 */
export function useNavigationItems(ctx: NavigationItemsContext): ShallowRef<NavigationItem[]> {
    const store = injectHydrationStore();
    const items = shallowRef<NavigationItem[]>([]);

    // only the latest resolve may write: an earlier one ran for a session or
    // section that has changed since
    let sequence = 0;
    const load = async () => {
        const current = ++sequence;
        const value = await ctx.resolve();

        if (current === sequence) {
            items.value = value;
        }
    };

    // Registered on both sides, or the ids `useId()` hands out below this
    // component differ between the server render and the browser. The hook
    // itself only ever runs on the server.
    onServerPrefetch(async () => {
        await load();
        store?.set(ctx.key, items.value);
    });

    if (isServerRuntime()) {
        return items;
    }

    const handedOver = store?.get<NavigationItem[]>(ctx.key);

    if (handedOver) {
        // one-shot: a later mount may belong to another session
        store?.delete(ctx.key);
        items.value = handedOver;
    }

    watch(ctx.watch, load, { immediate: true });

    return items;
}
