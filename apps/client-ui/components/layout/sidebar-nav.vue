<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import { injectStore, storeToRefs } from '@authup/client-web-kit';
import type { NavigationResolverContext } from '@vuecs/navigation';
import { VCNavItems } from '@vuecs/navigation';
import { defineNuxtComponent } from '#app';
import { LayoutTopNavigationRegistryId, Navigation } from '../../config/layout';

/**
 * The realm heading and the side navigation, shared by the sidebar and the
 * mobile navigation drawer (header).
 */
export default defineNuxtComponent({
    components: { VCNavItems },
    setup() {
        const store = injectStore();

        const { realmManagement } = storeToRefs(store);

        // Sidebar items are permission-filtered and additionally vary by the
        // active top-level section. The header's top `<VCNavItems registry>`
        // publishes its active trail to the shared navigation registry; this
        // resolver reads that section's name (synchronously, so the nav tracks
        // it as a reactive dep) and re-renders whenever it changes — i.e. on a
        // click of the url-less "Admin"/"Home" tab or on navigation across the
        // `/admin` boundary. The `:watch` list covers session transitions read
        // only after the first `await` inside the resolver.
        const navigation = new Navigation(store);
        const sideItems = (ctx: NavigationResolverContext) => {
            const activeTopName = ctx.registry(LayoutTopNavigationRegistryId)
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
            realmManagement,
            sideItems,
            sideItemsWatch,
        };
    },
});
</script>
<template>
    <div
        v-if="realmManagement"
        class="sidebar-header"
    >
        <div class="text-center">
            {{ realmManagement.name }}
        </div>
    </div>

    <VCNavItems
        class="sidebar-menu flex flex-col list-none"
        :data="sideItems"
        :watch="sideItemsWatch"
    />
</template>
