/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { RouteLocationRaw } from 'vue-router';
import { computed, defineComponent } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useToast } from '../../composables/toast';

/** What the pages import from `#app` and `#imports`, without Nuxt. */
export { computed, useRoute, useToast };
export const defineNuxtComponent = defineComponent;

// A compiler macro in a Nuxt build.
export function definePageMeta() {}

export async function navigateTo(to: RouteLocationRaw) {
    const router = useRouter();

    await router.push(to);
}

export function createError(input: { message?: string }) {
    return new Error(input.message);
}
