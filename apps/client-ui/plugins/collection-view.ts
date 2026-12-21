/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { provideEntityCollectionViewStore } from '@authup/client-web-components';
import { createRouteFilterStore } from '@vuecs/filters/router';
import { defineNuxtPlugin, useRouter } from '#app';

/**
 * Every collection view keeps its filters, sort and page in the route query, so a
 * filtered list survives a reload and can be shared as a link. Without a
 * provided store the views fall back to one in memory.
 */
export default defineNuxtPlugin((ctx) => {
    provideEntityCollectionViewStore(createRouteFilterStore(useRouter()), ctx.vueApp);
});
