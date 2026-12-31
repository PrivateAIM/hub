<!--
  - Copyright (c) 2021-2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import { StoreAuthStatus, injectStore, storeToRefs } from '@authup/client-web-kit';
import { VCCountdown } from '@vuecs/countdown';
import { VCIcon } from '@vuecs/icon';
import { VCNavItems, injectNavigationRegistry } from '@vuecs/navigation';
import { defineNuxtComponent } from '#app';
import { computed, useRoute } from '#imports';
import {
    LayoutDrawerNavigationRegistryId,
    LayoutTopNavigationName,
    LayoutTopNavigationRegistryId,
    Navigation,
    isAdminPath,
} from '../../config/layout';
import PageRealmSwitcher from './realm-switcher.vue';
import PageSessionRow from './session-row.vue';

export default defineNuxtComponent({
    components: {
        PageRealmSwitcher,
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
            realmManagement,
        } = storeToRefs(store);

        const authenticated = computed(() => status.value === StoreAuthStatus.AUTHENTICATED);

        const tokenExpiresIn = computed(() => {
            if (!tokenExpireDate.value) {
                return 0;
            }

            return tokenExpireDate.value.getTime() - Date.now();
        });

        // The active top-level section, which the top `<VCNavItems registry>`
        // beside this sidebar (the header's, or the drawer's own) publishes to
        // the shared navigation registry; it also follows a click on the
        // url-less "Admin"/"Home" tab. That nav registers once mounted, so the
        // server render and the hydration decide by the path.
        const registryId = props.drawer ?
            LayoutDrawerNavigationRegistryId :
            LayoutTopNavigationRegistryId;
        const registry = injectNavigationRegistry();
        const route = useRoute();
        const isAdminSection = computed(() => {
            const top = registry.get(registryId).activeTrail.value[0];

            return top ?
                top.name === LayoutTopNavigationName.ADMIN :
                isAdminPath(route.path);
        });

        // Permission-filtered, and different per section.
        const navigation = new Navigation(store);
        const sideNavigation = {
            data: () => navigation.getSideItems(isAdminSection.value),
            // the resolver reads the session after its first `await`, where
            // `<VCNavItems>` tracks nothing
            watch: [
                () => store.status,
                () => store.userId,
                () => store.realmManagement,
                () => store.permissionRevision,
            ],
        };

        // Only the admin pages read the managed realm; projects and analyses
        // always use the session's own.
        const managesRealm = computed(() => !!realmManagement.value && isAdminSection.value);

        return {
            authenticated,
            managesRealm,
            sideNavigation,
            tokenExpiresIn,
        };
    },
});
</script>
<template>
    <div :class="{ 'page-sidebar-column': !drawer }">
        <div :class="drawer ? 'page-sidebar-drawer' : 'page-sidebar'">
            <!--
                The list scrolls; the managed realm (admin only) and the
                session row stay pinned to the sidebar's foot. The drawer adds
                its top items above the list (`top`) and its preferences above
                the pinned rows (`bottom`).
            -->
            <div class="sidebar-body">
                <slot name="top" />

                <VCNavItems
                    class="sidebar-menu flex flex-col list-none"
                    :data="sideNavigation.data"
                    :watch="sideNavigation.watch"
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
                                <!-- a second may pass between render and hydration -->
                                <span
                                    class="text-success-600"
                                    data-allow-mismatch="text"
                                >
                                    {{ props.minutes }} minute(s), {{ props.seconds }} second(s)
                                </span>
                            </template>
                        </VCCountdown>
                    </small>
                </div>
            </div>

            <slot name="bottom" />

            <PageRealmSwitcher v-if="managesRealm" />

            <PageSessionRow />
        </div>
    </div>
</template>
