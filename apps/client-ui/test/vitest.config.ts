/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import vue from '@vitejs/plugin-vue';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const nuxt = fileURLToPath(new URL('utils/nuxt.ts', import.meta.url));

// The node environment: a suite that needs a DOM asks for it with
// `@vitest-environment happy-dom`. The pages import from Nuxt's virtual
// modules, which exist in a Nuxt build only.
export default defineConfig({
    plugins: [vue()],
    resolve: {
        alias: {
            '#imports': nuxt,
            '#app': nuxt,
            '~': fileURLToPath(new URL('..', import.meta.url)),
        },
    },
    test: { include: ['test/unit/**/*.spec.ts'] },
});
