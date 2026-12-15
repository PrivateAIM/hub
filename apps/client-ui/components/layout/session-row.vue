<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import { StoreAuthStatus, injectStore, storeToRefs } from '@authup/client-web-kit';
import { VCIcon } from '@vuecs/icon';
import { computed } from '#imports';
import { defineNuxtComponent } from '#app';
import { useAccountConsoleURL } from '../../core';

/**
 * The signed-in user at the foot of the sidebar: a link to the account
 * console and the logout. Renders nothing without a session.
 */
export default defineNuxtComponent({
    components: { VCIcon },
    setup() {
        const store = injectStore();
        const {
            realmId,
            status,
            user,
        } = storeToRefs(store);

        const authenticated = computed(() => status.value === StoreAuthStatus.AUTHENTICATED && !!user.value);
        const userName = computed(() => (user.value ? user.value.displayName || user.value.name : ''));

        // Leaves the app: self-service lives in Authup's account console on
        // the IdP origin, so this is a plain anchor rather than a <NuxtLink>.
        //
        // The session realm rides along so that an IdP session which expired
        // under this still-authenticated UI session resumes on that realm's
        // sign-in instead of the console's realm chooser. It has to be a
        // computed: the store resolves the session AFTER setup runs, so a
        // realm read once here would be empty on exactly the page load that
        // follows the redirect back from the IdP.
        const buildAccountURL = useAccountConsoleURL();
        const accountURL = computed(() => buildAccountURL({ realmId: realmId.value }));

        return {
            accountURL,
            authenticated,
            userName,
        };
    },
});
</script>
<template>
    <div
        v-if="authenticated"
        class="sidebar-session"
    >
        <a
            :href="accountURL"
            class="sidebar-session-account"
        >
            <VCIcon
                name="fa6-solid:circle-user"
                class="user-glyph"
            />
            <span class="sidebar-session-label">
                <span class="sidebar-session-name">{{ userName }}</span>
                <span class="sidebar-session-hint">Manage account</span>
            </span>
        </a>
        <NuxtLink
            to="/logout"
            class="sidebar-session-logout"
            aria-label="Logout"
            title="Logout"
        >
            <VCIcon name="fa6-solid:power-off" />
        </NuxtLink>
    </div>
</template>
