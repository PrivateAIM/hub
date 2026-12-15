<!--
  - Copyright (c) 2021-2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import { ARealmSwitcher } from '@authup/client-web-components';
import { StoreAuthStatus, injectStore, storeToRefs } from '@authup/client-web-kit';
import { VCCountdown } from '@vuecs/countdown';
import { VCIcon } from '@vuecs/icon';
import type { NavigationResolverContext } from '@vuecs/navigation';
import { VCNavItems } from '@vuecs/navigation';
import { defineNuxtComponent } from '#app';
import { computed } from '#imports';
import {
    LayoutDrawerNavigationRegistryId,
    LayoutTopNavigationRegistryId,
    Navigation,
} from '../../config/layout';
import PageSessionRow from './session-row.vue';

export default defineNuxtComponent({
    components: {
        ARealmSwitcher,
        PageSessionRow,
        VCCountdown,
        VCIcon,
        VCNavItems,
    },
    props: {
        // rendered inside the navigation drawer instead of in flow
        drawer: {
            type: Boolean,
            default: false,
        },
    },
    setup(props) {
        const store = injectStore();

        const {
            status,
            accessTokenExpireDate: tokenExpireDate,
        } = storeToRefs(store);

        const authenticated = computed(() => status.value === StoreAuthStatus.AUTHENTICATED);

        const tokenExpiresIn = computed(() => {
            if (!tokenExpireDate.value) {
                return 0;
            }

            return tokenExpireDate.value.getTime() - Date.now();
        });

        // Sidebar items are permission-filtered and additionally vary by the
        // active top-level section. The top `<VCNavItems registry>` beside
        // this sidebar (the header's, or the drawer's own) publishes its
        // active trail to the shared navigation registry; this resolver reads
        // that section's name (synchronously, so the nav tracks it as a
        // reactive dep) and re-renders whenever it changes — i.e. on a click
        // of the url-less "Admin"/"Home" tab or on navigation across the
        // `/admin` boundary. The `:watch` list covers session transitions read
        // only after the first `await` inside the resolver.
        const navigation = new Navigation(store);
        const sideItems = (ctx: NavigationResolverContext) => {
            const registryId = props.drawer ?
                LayoutDrawerNavigationRegistryId :
                LayoutTopNavigationRegistryId;
            const activeTopName = ctx.registry(registryId)
                .activeTrail.value[0]?.name;

            return navigation.getSideItems(activeTopName);
        };
        const sideItemsWatch = [
            () => store.status,
            () => store.userId,
            () => store.realmManagement,
            () => store.permissionRevision,
        ];

        return {
            authenticated,
            sideItems,
            sideItemsWatch,
            tokenExpiresIn,
        };
    },
});
</script>
<template>
    <div :class="{ 'page-sidebar-column': !drawer }">
        <div :class="drawer ? 'page-sidebar-drawer' : 'page-sidebar'">
            <!--
                The list scrolls between the realm switcher pinned to the
                sidebar's top and the session row pinned to its foot. The
                drawer adds its top items above the list (`top`) and its
                preferences above the session row (`bottom`).
            -->
            <ARealmSwitcher
                class="sidebar-realm"
                :mode="drawer ? 'inline' : 'popover'"
            />

            <div class="sidebar-body">
                <slot name="top" />

                <VCNavItems
                    class="sidebar-menu flex flex-col list-none"
                    :data="sideItems"
                    :watch="sideItemsWatch"
                />

                <div
                    v-if="authenticated && tokenExpiresIn > 0"
                    class="session-info font-light mt-auto mx-3 mb-1"
                >
                    <small>
                        <VCCountdown :time="tokenExpiresIn">
                            <template #default="props">
                                <VCIcon
                                    name="fa6-solid:clock"
                                    class="pe-1"
                                /> The session will be renewed in
                                <span class="text-success-600">
                                    {{ props.minutes }} minute(s), {{ props.seconds }} second(s)
                                </span>
                            </template>
                        </VCCountdown>
                    </small>
                </div>
            </div>

            <slot name="bottom" />

            <PageSessionRow />
        </div>
    </div>
</template>
