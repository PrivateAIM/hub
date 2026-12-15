<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import { AColorModeSwitcher } from '@authup/client-web-components';
import { VCNavItems } from '@vuecs/navigation';
import { VCDrawer } from '@vuecs/overlays';
import { useColorMode, useRoute, watch } from '#imports';
import { defineNuxtComponent } from '#app';
import { useTopNavigation } from '../../composables/top-navigation';
import { LayoutDrawerNavigationRegistryId } from '../../config/layout';
import PageSidebar from './sidebar.vue';

/**
 * Small screens: the top items, the sidebar and the colour mode in one
 * drawer, opened from the header.
 */
export default defineNuxtComponent({
    components: {
        AColorModeSwitcher,
        PageSidebar,
        VCDrawer,
        VCNavItems,
    },
    props: {
        open: {
            type: Boolean,
            default: false,
        },
    },
    emits: { 'update:open': (value: boolean) => typeof value === 'boolean' },
    setup(_props, { emit }) {
        const route = useRoute();

        // a selected entry navigates; the drawer must not cover the page it opened
        watch(() => route.fullPath, () => emit('update:open', false));

        const { items: topItems, watch: topItemsWatch } = useTopNavigation();
        const { isDark } = useColorMode();

        return {
            isDark,
            registryId: LayoutDrawerNavigationRegistryId,
            setOpen: (value: boolean) => emit('update:open', value),
            topItems,
            topItemsWatch,
        };
    },
});
</script>
<template>
    <VCDrawer
        class="page-navigation-drawer"
        side="left"
        :open="open"
        title="Navigation"
        close-label="Close navigation"
        @update:open="setOpen"
    >
        <PageSidebar
            class="flex min-h-0 grow flex-col"
            :drawer="true"
        >
            <template #top>
                <div class="navigation-drawer-section">
                    <div class="navigation-drawer-label">
                        Menu
                    </div>
                    <VCNavItems
                        class="flex flex-col list-none"
                        :data="topItems"
                        :watch="topItemsWatch"
                        registry
                        :registry-id="registryId"
                    />
                </div>
            </template>
            <template #bottom>
                <div class="navigation-drawer-gadgets">
                    <AColorModeSwitcher
                        v-model:dark="isDark"
                        class="navigation-drawer-gadget"
                    >
                        <span>{{ isDark ? 'Light mode' : 'Dark mode' }}</span>
                    </AColorModeSwitcher>
                </div>
            </template>
        </PageSidebar>
    </VCDrawer>
</template>
