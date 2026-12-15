<!--
  - Copyright (c) 2021-2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import { StoreAuthStatus, injectStore, storeToRefs } from '@authup/client-web-kit';
import { FDisplayName } from '@privateaim/client-vue';
import { VCGravatar } from '@vuecs/gravatar';
import { VCIcon } from '@vuecs/icon';
import { VCNavItems } from '@vuecs/navigation';
import { VCDrawer } from '@vuecs/overlays';
import {
    computed,
    ref,
    useColorMode,
    useRoute,
    watch,
} from '#imports';
import { defineNuxtComponent } from '#app';
import { LayoutTopNavigationRegistryId, Navigation } from '../../config/layout';
import { useAccountConsoleURL } from '../../core';
import Logo from '../svg/Logo';
import SidebarNav from './sidebar-nav.vue';

export default defineNuxtComponent({
    components: {
        FDisplayName,
        Logo,
        SidebarNav,
        VCDrawer,
        VCGravatar,
        VCIcon,
        VCNavItems,
    },
    setup() {
        const store = injectStore();
        const {
            realmId,
            status,
            user,
        } = storeToRefs(store);

        const authenticated = computed(() => status.value === StoreAuthStatus.AUTHENTICATED);

        const displayNav = ref(false);

        const toggleNav = () => {
            displayNav.value = !displayNav.value;
        };

        // Small screens: the sidebar shrinks to an icon rail, so its labelled
        // navigation opens in a drawer. Closes once a link navigated.
        const displayDrawer = ref(false);
        const route = useRoute();

        watch(() => route.fullPath, () => {
            displayDrawer.value = false;
        });

        // Top nav is permission-filtered — pass the resolver as `:data` to
        // `<VCNavItems>`. The reactive session reads happen after an `await`
        // inside the resolver, so the explicit `:watch` list re-runs it on
        // every session transition (login/logout, identity change).
        const navigation = new Navigation(store);
        const topItems = () => navigation.getTopItems();
        const topItemsWatch = [
            () => store.status,
            () => store.userId,
            () => store.realmManagement,
            () => store.permissionRevision,
        ];

        const { isDark } = useColorMode();
        const toggleColorMode = () => {
            isDark.value = !isDark.value;
        };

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
            user,
            toggleNav,
            displayNav,
            displayDrawer,
            topItems,
            topItemsWatch,
            topRegistryId: LayoutTopNavigationRegistryId,
            isDark,
            toggleColorMode,
        };
    },
});
</script>
<template>
    <div>
        <header class="page-header fixed-top">
            <div class="header-title">
                <div class="toggle-box">
                    <button
                        type="button"
                        class="toggle-trigger"
                        @click="toggleNav"
                    >
                        <span class="sr-only">Toggle navigation</span>
                        <span class="icon-bar" />
                        <span class="icon-bar" />
                        <span class="icon-bar" />
                    </button>
                </div>
                <div
                    v-if="authenticated"
                    class="drawer-box"
                >
                    <VCDrawer
                        v-model:open="displayDrawer"
                        side="left"
                        title="Navigation"
                    >
                        <template #trigger>
                            <button
                                type="button"
                                class="drawer-trigger"
                            >
                                <VCIcon name="fa6-solid:bars" />
                                <span>Menu</span>
                            </button>
                        </template>
                        <div class="page-sidebar-drawer">
                            <SidebarNav />
                        </div>
                    </VCDrawer>
                </div>
                <div class="logo">
                    <Logo :height="32" />
                    <div class="logo-text">
                        <span>H</span>U<span>B</span>
                    </div>
                </div>
            </div>
            <nav class="page-navbar md:flex-nowrap md:justify-start">
                <div
                    id="page-navbar"
                    class="navbar-content grow basis-full items-center md:flex!"
                    :class="{ hidden: !displayNav }"
                >
                    <VCNavItems
                        class="flex flex-col list-none md:flex-row!"
                        :data="topItems"
                        :watch="topItemsWatch"
                        registry
                        :registry-id="topRegistryId"
                    />
                    <ul class="flex flex-col list-none md:flex-row! vc-nav-items navbar-gadgets">
                        <li class="vc-nav-item">
                            <button
                                type="button"
                                class="vc-nav-link"
                                :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
                                :aria-pressed="isDark ? 'true' : 'false'"
                                @click.prevent="toggleColorMode"
                            >
                                <VCIcon :name="isDark ? 'fa6-solid:sun' : 'fa6-solid:moon'" />
                            </button>
                        </li>
                        <template v-if="authenticated && user">
                            <li class="vc-nav-item">
                                <nuxt-link
                                    class="vc-nav-link user-link"
                                    :to="'/users/'+user.id"
                                >
                                    <!--
                                        authup >= 1.0.0-beta.64 restored
                                        `email` onto the session user
                                        (`store.user`), so the real address
                                        drives the Gravatar hash again (it had
                                        been narrowed off on beta.63, see
                                        AGENTS.md). `buildUser()` answers `''`
                                        rather than omitting the field when the
                                        introspected token carries no email
                                        claim (a provisioning-created user can
                                        lack one), and `<VCGravatar>` has no
                                        empty-string guard — `md5('')` would
                                        collapse every such user onto one
                                        shared avatar. Fall back to the
                                        (always-present, per-account) subject
                                        id in that case.
                                    -->
                                    <VCGravatar :email="user.email || user.id" />
                                    <span>
                                        <FDisplayName
                                            :name="user.name"
                                            :display-name="user.displayName"
                                        />
                                    </span>
                                </nuxt-link>
                            </li>
                            <li
                                v-if="accountURL"
                                class="vc-nav-item"
                            >
                                <a
                                    :href="accountURL"
                                    class="vc-nav-link"
                                    aria-label="Account"
                                >
                                    <VCIcon name="fa6-solid:user-gear" />
                                </a>
                            </li>
                            <li class="vc-nav-item">
                                <nuxt-link
                                    :to="'/logout'"
                                    class="vc-nav-link"
                                >
                                    <VCIcon name="fa6-solid:power-off" />
                                </nuxt-link>
                            </li>
                        </template>
                    </ul>
                </div>
            </nav>
        </header>
    </div>
</template>
