/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { isClientErrorWithStatusCode } from 'hapic';
import type { Ref } from 'vue';
import {
    getCurrentScope,
    onBeforeUnmount,
    onMounted,
    onScopeDispose,
    ref,
    shallowRef,
} from 'vue';
import type { EntityCountQuery, EntityCountsOptions } from './types';

/**
 * The totals of several lists, by key: counted by the lists themselves, so a
 * number never differs from the list behind it. A failed refresh keeps the
 * last number of its scope, a 403 clears it. The caller loads (in
 * `onMounted`: the counts are not hydrated).
 */
export function useEntityCounts<K extends string>(options: EntityCountsOptions<K>) : {
    counts: Ref<Partial<Record<K, number>>>,
    busy: Ref<boolean>,
    load: () => Promise<void>,
} {
    const counts = shallowRef<Partial<Record<K, number>>>({});
    const busy = ref(false);

    let scope = options.scope?.();
    // a lasting failure is reported once, not on every refresh
    let reported = false;
    let disposed = false;

    // only the latest load may write
    let sequence = 0;

    const load = async () => {
        if (disposed) {
            return;
        }

        sequence++;

        const current = sequence;
        const nextScope = options.scope?.();

        if (nextScope !== scope) {
            scope = nextScope;
            counts.value = {};
            reported = false;
        }

        let failed = false;

        const count = async (key: string, query: EntityCountQuery) => {
            let total: number | undefined;

            try {
                const response = await query({ pagination: { limit: 1 } });

                total = response.meta.total;
            } catch (e) {
                if (current !== sequence) {
                    return;
                }

                if (!isClientErrorWithStatusCode(e, 403)) {
                    failed = true;

                    if (!reported) {
                        reported = true;
                        options.onError?.(e);
                    }

                    return;
                }
            }

            if (current === sequence) {
                counts.value = { ...counts.value, [key]: total };
            }
        };

        busy.value = true;

        await Promise.all(
            Object.entries<EntityCountQuery | undefined>(options.queries())
                .map(([key, query]) => query && count(key, query)),
        );

        if (!(current === sequence)) {
            return;
        }

        busy.value = false;
        reported = failed;
    };

    if (getCurrentScope()) {
        onScopeDispose(() => {
            disposed = true;
            sequence++;
        });
    }

    return {
        busy,
        counts,
        load,
    };
}

/**
 * Loads the counts of a frame once it is mounted. Some of them only a few
 * pages show: such a page calls `demand` in its setup, and the queries of the
 * frame ask `isDemanded` whether to include them.
 */
export function useEntityCountDemand(load: () => Promise<void>) : {
    demand: () => void,
    isDemanded: () => boolean,
} {
    let pages = 0;
    let mounted = false;

    onMounted(() => {
        mounted = true;

        return load();
    });

    const demand = () => {
        // the first load of the frame serves a page opened with it
        const served = !mounted;

        pages++;

        onMounted(() => (served ? undefined : load()));
        onBeforeUnmount(() => {
            pages--;
        });
    };

    return { demand, isDemanded: () => pages > 0 };
}
