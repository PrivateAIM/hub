/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { FormOption } from '@vuecs/forms';
import type { Ref } from 'vue';
import { onMounted, ref } from 'vue';

/**
 * The options of a select in a filter panel, read once in the browser. The
 * list works without them, so a failed read leaves only "any".
 */
export function useFilterOptions(read: () => Promise<FormOption[]>) : Ref<FormOption[]> {
    const options = ref<FormOption[]>([]);

    onMounted(async () => {
        try {
            options.value = await read();
        } catch {
            options.value = [];
        }
    });

    return options;
}
