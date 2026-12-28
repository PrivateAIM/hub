/*
 * Copyright (c) 2021-2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { ModuleOptions } from '@authup/client-web-nuxt';
import path from 'node:path';
import { defineNuxtConfig } from 'nuxt/config';
import tailwindcss from '@tailwindcss/vite';
import { NuxtIconBundle } from '@nuxt/icon/vite';
import { z } from 'zod';
import { iconBundleOptions } from './icon-bundle.config.ts';

// Each value falls back to the variable set at build time: a schema gets that
// value as its default only when it is set, so no value becomes required that
// was optional before — apart from the four public service URLs, which the
// app cannot work without.
function optionalURL(buildValue: string | undefined) {
    return buildValue ? z.url().default(buildValue) : z.url().optional();
}

function requiredURL(buildValue: string | undefined) {
    return buildValue ? z.url().default(buildValue) : z.url();
}

function optionalString(buildValue: string | undefined) {
    return buildValue ? z.string().default(buildValue) : z.string().optional();
}

export default defineNuxtConfig({
    vite: {
        plugins: [
            tailwindcss(),
            // Ship only the icons this app renders — @nuxt/icon's STANDALONE
            // vite plugin, not the Nuxt module. `plugins/vuecs.ts` imports the
            // `virtual:nuxt-icon-bundle/register` module it emits. The options
            // (and the reasoning behind every glob) live next door, so
            // `test/unit/icon-bundle.spec.ts` can pin them.
            NuxtIconBundle(iconBundleOptions),
        ],
    },

    experimental: {
        appManifest: false,
        // `<NuxtErrorBoundary>` (layouts/default.vue) also catches errors of
        // the server render, so a failing page keeps the shell.
        ssrErrorBoundary: true,
        scanPageMeta: false,
        // Generates a `RouteNamedMap` from the `pages/` tree, so `useRoute(name)`
        // narrows `params` to that route's own segments. Without it a mistyped or
        // renamed route param (`[project_id]` -> `[projectId]`) is invisible:
        // `route.params.x` is `string | string[]` for every route, so the page
        // renders with an `undefined` id.
        //
        // Every `useRoute()` MUST pass its route name — without the generic it
        // returns a union of all routes and no `params` member resolves.
        typedPages: true,
        // Freezes the route table at build time (nuxt >= 4.7): the server
        // builds the matcher once instead of per request and answers paths no
        // page matches with an early 404. `router.addRoute()` /
        // `removeRoute()` / `clearRoutes()` throw, so nothing here (nor
        // @authup/client-web-nuxt) may register routes at runtime.
        staticRoutes: true,
    },

    // Standard-Schema validated (nuxt >= 4.7). When the server starts, Nuxt
    // applies the `NUXT_*` environment variables and checks the result against
    // the schema's JSON Schema — presence and type, NOT `format`, so a
    // malformed URL is not caught — and refuses to start with one error
    // listing every issue. One schema for the whole object rather than one
    // per key: a per-key schema is type-checked against the generated
    // `RuntimeConfig`, whose optionality flips with the build environment.
    runtimeConfig: z.object({
        authupUrl: optionalURL(process.env.AUTHUP_URL),
        coreUrl: optionalURL(process.env.CORE_URL),
        storageUrl: optionalURL(process.env.STORAGE_URL),
        telemetryUrl: optionalURL(process.env.TELEMETRY_URL),

        public: z.object({
            authupUrl: requiredURL(process.env.AUTHUP_URL),
            // OAuth2 client the UI uses for the authorization-code (PKCE) login
            // flow. Defaults to the Authup built-in "admin-console" client
            // (CLIENT_ADMIN_CONSOLE_NAME) at the call site; override per
            // deployment when the UI runs on its own origin and uses a
            // dedicated client. The client must register
            // `<ui-origin>/login/callback**` as a redirect URI — the trailing
            // `**` is required since authup `1.0.0-beta.63`, which carries the
            // post-login destination in the callback URI's query and matches
            // registrations against the full URL including that query.
            authupClientId: optionalString(process.env.AUTHUP_CLIENT_ID),
            // Self-service account console (profile, password, authenticators,
            // sessions, applications), served by Authup's server-core on the
            // IdP origin as of v1.0.0-beta.59, at `/console/account` since
            // v1.0.0-beta.64. The UI has no settings area of its own and
            // links here instead. Empty falls back to
            // `<authupUrl>/console/account` at the call site; override per
            // deployment (NUXT_PUBLIC_ACCOUNT_URL at container runtime).
            accountUrl: z.string().default(process.env.ACCOUNT_URL || ''),
            coreUrl: requiredURL(process.env.CORE_URL),
            storageUrl: requiredURL(process.env.STORAGE_URL),
            telemetryUrl: requiredURL(process.env.TELEMETRY_URL),

            cookieDomain: optionalString(process.env.COOKIE_DOMAIN),
            version: optionalString(process.env.npm_package_version),
        }),
    }),

    telemetry: false,
    ssr: true,

    // Type errors show in the dev server's problems drawer while editing.
    // Builds already run `nuxi typecheck` (`build:types`), so not twice.
    typescript: { typeCheck: 'dev' },

    // The OAuth2 authorization-code exchange runs CLIENT-side only — the
    // @authup/client-web-nuxt RoutingInterceptor skips the `?code=` exchange
    // on the server (`import.meta.server` guard). With SSR on, the callback
    // page's `navigateTo('/')` would 302 away on the server before the client
    // can exchange the code, bouncing the user back to /login. Render the
    // callback client-only so the interceptor handles the code. (Mirrors
    // authup's client-web.)
    routeRules: {
        '/login/callback': { ssr: false },
        // The pages of the former "Services" section live one level up.
        '/admin/services/**': { redirect: '/admin/**' },
    },

    alias: {
        '@privateaim/core-kit': path.join(import.meta.dirname, '..', '..', 'packages', 'core-kit', 'src'),
        '@privateaim/kit': path.join(import.meta.dirname, '..', '..', 'packages', 'kit', 'src'),
        '@privateaim/client-vue': path.join(import.meta.dirname, '..', '..', 'packages', 'client-vue', 'src'),
        '@privateaim/storage-kit': path.join(import.meta.dirname, '..', '..', 'packages', 'storage-kit', 'src'),
        '@privateaim/telemetry-kit': path.join(import.meta.dirname, '..', '..', 'packages', 'telemetry-kit', 'src'),
    },

    /*
 ** Global CSS
 */
    css: [
        // App-local Tailwind v4 entry — `@import`s @privateaim/client-vue-theme
        // (which transitively pulls in @authup/client-web-components-theme +
        // tailwindcss + @vuecs/design + @vuecs/theme-tailwind + the authup
        // kit-component styles + every migrated hub chrome stylesheet) and
        // adds `@source` scopes for this app's template tree + the
        // client-vue hyperscript .ts tree + per-app nested vuecs deps. The
        // theme package absorbed all the former local assets/css/* project
        // stylesheets.
        '@/assets/css/tailwind.css',
        '@/../../packages/client-vue/dist/style.css',
        '@/assets/css/fonts.css',
    ],

    /*
 ** Nuxt.js modules
 */
    modules: [
        '@pinia/nuxt',
        [
            // ../client-web-nuxt/src/module
            '@authup/client-web-nuxt',
{
    apiURLRuntimeKey: 'authupUrl',
    cookieDomainRuntimeKey: 'cookieDomain',
    // Namespaces every session cookie name (`access_token` ->
    // `<prefix>access_token`), so Authup's own hosted pages can't collide
    // with the UI's cookies once `NUXT_PUBLIC_COOKIE_DOMAIN` is widened to
    // share the UI's session across its own hosts. No backend reads the
    // cookie. Empty by default — only needed alongside a widened cookie domain, see
    // docs/src/reference/frontend/index.md#session-cookies. No
    // `cookiePrefixRuntimeKey` exists on this option (authup >=
    // 1.0.0-beta.64), so unlike `apiURL`/`cookieDomain` this is read from
    // `runtimeConfig.public.authup.cookiePrefix` — override at container
    // runtime with `NUXT_PUBLIC_AUTHUP_COOKIE_PREFIX`.
    cookiePrefix: process.env.COOKIE_PREFIX || '',
    // The session lives in cookies, also on `/login/callback`, which is
    // rendered in the browser only: a server render reads nothing else.
    ssr: true,
} satisfies ModuleOptions,
        ],
        [
            '@nuxtjs/google-fonts',
            {
                families: {
                    Asap: [400, 700],
                    Nunito: [400, 700],
                },
                download: true,
            },
        ],
        '@vuecs/nuxt',
    ],

    // @vuecs/nuxt — only wire color-mode persistence here. Theme
    // registration + per-package plugins stay in plugins/vuecs.ts
    // (which handles installForms / installTable / etc. + defaults).
    // `themes: []` prevents the module from auto-installing a duplicate
    // theme manager. `injectTokens: false` — @vuecs/design is already
    // pulled in via @privateaim/client-vue-theme's CSS @import chain.
    vuecs: {
        injectTokens: false,
        themes: [],
        colorMode: { value: 'system' },
        colorPalette: false,
    },

    compatibilityDate: '2025-01-21',
});
