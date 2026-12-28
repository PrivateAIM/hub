<!--
  - Copyright (c) 2021-2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import type { Realm } from '@authup/core-kit';
import { CLIENT_ADMIN_CONSOLE_NAME } from '@authup/core-kit';
import {
    ARealmPicker,
} from '@authup/client-web-components';
import {
    buildAuthorizeURL,
    createPKCE,
    createState,
    injectHTTPClient,
    resolveLoginRedirect,
    saveAuthorizationRequest,
} from '@authup/client-web-kit';
import { ref } from 'vue';
import { useRoute } from 'vue-router';
import { defineNuxtComponent, useRuntimeConfig } from '#app';
import { definePageMeta, useToast } from '#imports';
import Logo from '../../components/svg/Logo';
import { LayoutKey } from '../../config/layout';

export default defineNuxtComponent({
    components: {
        ARealmPicker,
        Logo,
    },
    setup() {
        definePageMeta({
            [LayoutKey.REQUIRED_LOGGED_OUT]: true,
            layout: 'auth',
        });

        const route = useRoute('login');
        const toast = useToast();
        const runtimeConfig = useRuntimeConfig();
        const apiClient = injectHTTPClient();

        // Configurable per deployment (AUTHUP_CLIENT_ID); defaults to the
        // Authup built-in "admin-console" client.
        //
        // The client must register `<ui-origin>/login/callback**` as a
        // redirect URI — note the trailing `**`. As of authup
        // `1.0.0-beta.63` the post-login destination rides in the callback
        // URI's own query (see below), and Authup matches a redirect URI
        // against the full canonical URL INCLUDING its query string. An
        // exact `<ui-origin>/login/callback` registration therefore stops
        // matching the moment a destination is carried, and the login fails
        // at the authorize step. A `<ui-origin>/**` pattern (what
        // TRUSTED_ORIGINS generates) covers it too.
        //
        // Authup beta.59 removed the shared `web` system client, so the two
        // remaining built-ins are per-app: `admin-console` and
        // `account-console`. This UI is the admin surface, so it defaults to
        // the former; a deployment serving the UI from its own origin should
        // still register a dedicated client and set AUTHUP_CLIENT_ID.
        const clientId = runtimeConfig.public.authupClientId || CLIENT_ADMIN_CONSOLE_NAME;

        const realmGrid = ref<{ reset: () => void } | null>(null);

        const handleSelect = async (realm: Realm) => {
            try {
                const pkce = await createPKCE();
                const state = createState();

                // Preserve the post-login destination AND any sibling query
                // params on the login URL (e.g. /login?redirect=/projects&x=1
                // → /projects?x=1). Only a site-relative path that is not the
                // login/logout route survives `resolveLoginRedirect`
                // (`//evil.com`, `/.//evil.com`, `/logout` are dropped).
                const { redirect, ...rest } = route.query;
                const destination = resolveLoginRedirect(redirect);
                let target: string | undefined;

                if (destination) {
                    const url = new URL(destination, window.location.origin);

                    for (const [key, value] of Object.entries(rest)) {
                        if (Array.isArray(value)) {
                            for (const entry of value) {
                                if (entry != null) {
                                    url.searchParams.append(key, entry);
                                }
                            }
                        } else if (value != null) {
                            url.searchParams.set(key, value);
                        }
                    }

                    target = `${url.pathname}${url.search}${url.hash}`;
                }

                // authup >= 1.0.0-beta.63 no longer stores the destination in
                // the authorization request. It rides in the callback URI's
                // own query, so the authorization server carries it back (it
                // appends `code`/`state` to whatever query is already there)
                // and `@authup/client-web-nuxt`'s routing interceptor reads
                // it off the callback route.
                //
                // The same string is replayed byte-for-byte at the `/token`
                // exchange (RFC 6749 4.1.3), so build it ONCE and hand the
                // identical value to both calls below.
                const callback = new URL('/login/callback', window.location.origin);

                if (target) {
                    callback.searchParams.set('redirect', target);
                }

                const redirectUri = callback.href;

                saveAuthorizationRequest({
                    state,
                    code_verifier: pkce.code_verifier,
                    redirect_uri: redirectUri,
                    client_id: clientId,
                    realm_id: realm.id,
                });

                window.location.href = buildAuthorizeURL({
                    baseURL: apiClient.getBaseURL() as string,
                    clientId,
                    realmId: realm.id,
                    redirectUri,
                    scope: 'global openid',
                    state,
                    codeChallenge: pkce.code_challenge,
                    codeChallengeMethod: pkce.code_challenge_method,
                    // The logout here leaves the session at Authup alive:
                    // offer another account instead of signing the last one
                    // in again.
                    prompt: 'select_account',
                });
            } catch (e) {
                // Drop the grid's auto-select skeleton so the user isn't
                // stranded when the redirect glue fails.
                realmGrid.value?.reset();

                if (toast) {
                    toast.show({
                        variant: 'warning',
                        body: e instanceof Error ? e.message : 'The login could not be started.',
                    });
                }
            }
        };

        return {
            handleSelect,
            realmGrid,
        };
    },
});
</script>
<template>
    <div class="login-entry">
        <div class="login-hero">
            <Logo :height="56" />
            <h1 class="login-title">
                FLAME Hub
            </h1>
            <p class="login-subtitle">
                Select your realm to continue
            </p>
        </div>

        <div class="login-realms">
            <ARealmPicker
                ref="realmGrid"
                @select="handleSelect"
            />
        </div>
    </div>
</template>
<style scoped>
.login-entry {
    position: relative;
    z-index: 1;
    width: 100%;
    max-width: 720px;
    margin: 0 auto;
}

.login-hero {
    /* Tailwind preflight makes the <img> (Logo) display:block, so text-align
       alone won't center it — lay the hero out as a centered column. */
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    margin-bottom: 2rem;
}

.login-title {
    margin-top: 0.75rem;
    font-weight: 800;
    font-size: 2rem;
    letter-spacing: 0.3px;
}

.login-subtitle {
    margin-top: 0.25rem;
    color: var(--vc-color-fg-muted, #9aa6bd);
}

/* Cap the picker height so a many-realm deployment (production runs 26+)
   scrolls inside the card instead of pushing the page past the viewport.
   ARealmPicker reveals its own search field past 8 realms to narrow the list. */
.login-realms {
    max-height: 52vh;
    overflow-y: auto;
    padding: 0.25rem;
}

/* Keep ARealmPicker's search pinned to the top of the scroll area so it stays
   reachable while browsing 26+ realms instead of scrolling out of view. The
   blurred backdrop hides tiles passing underneath. */
.login-realms :deep(.a-realm-search) {
    position: sticky;
    top: 0;
    z-index: 1;
    padding: 0.35rem 0.25rem 0.6rem;
    background: color-mix(in srgb, var(--vc-color-bg, #070b16) 82%, transparent);
    backdrop-filter: blur(8px);
}

/* The tile's hover drop-shadow extends past the tile and gets clipped to a hard
   rectangle by the scrollable picker (.login-realms overflow), reading as a
   square box over the rounded tiles. Drop the shadow — the kit's gradient
   border + lift are cue enough. */
.login-realms :deep(.a-realm-grid-item:hover) {
    box-shadow: none;
}
</style>
