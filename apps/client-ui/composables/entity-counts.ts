/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { isClientErrorWithStatusCode } from 'hapic';
import type { Ref } from 'vue';
import { ref, shallowRef } from 'vue';
import type { EntityCountQuery, EntityCountsOptions } from './types';

/**
 * The totals of several lists, by key: counted by the lists themselves, so a
 * number never differs from the list behind it. A count that fails is
 * `undefined` until a later load succeeds, never the number of an earlier
 * scope. The caller loads (in `onMounted`: the counts are not hydrated).
 */
export function useEntityCounts<K extends string>(options: EntityCountsOptions<K>) : {
    counts: Ref<Partial<Record<K, number>>>,
    busy: Ref<boolean>,
    load: () => Promise<void>,
} {
    const counts = shallowRef<Partial<Record<K, number>>>({});
    const busy = ref(false);

    // only the latest load may write
    let sequence = 0;

    const load = async () => {
        sequence++;

        const current = sequence;
        let reported = false;

        const count = async (key: string, query: EntityCountQuery) => {
            let total: number | undefined;

            try {
                const response = await query({ pagination: { limit: 1 } });

                total = response.meta.total;
            } catch (e) {
                if (current === sequence && !reported && !isClientErrorWithStatusCode(e, 403)) {
                    reported = true;
                    options.onError?.(e);
                }
            }

            if (current === sequence) {
                counts.value = { ...counts.value, [key]: total };
            }
        };

        busy.value = true;

        await Promise.all(
            Object.entries<EntityCountQuery>(options.queries()).map(([key, query]) => count(key, query)),
        );

        if (current === sequence) {
            busy.value = false;
        }
    };

    return {
        busy,
        counts,
        load,
    };
}
