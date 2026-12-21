<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import { AColorModeSwitcher } from '@authup/client-web-components';
import { useTranslationsForNamespace } from '@authup/client-web-kit';
import { TranslatorTranslationAppKey, TranslatorTranslationNamespace } from '@authup/i18n';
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

        const labels = useTranslationsForNamespace(TranslatorTranslationNamespace.APP, [
            { key: TranslatorTranslationAppKey.NAVIGATION },
            { key: TranslatorTranslationAppKey.CLOSE_NAVIGATION },
            { key: TranslatorTranslationAppKey.MENU },
            { key: TranslatorTranslationAppKey.LIGHT_MODE },
            { key: TranslatorTranslationAppKey.DARK_MODE },
        ] as const);

        return {
            isDark,
            labels,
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
        :title="labels.navigation"
        :close-label="labels.closeNavigation"
        @update:open="setOpen"
    >
        <PageSidebar
            class="flex min-h-0 grow flex-col"
            :drawer="true"
        >
            <template #top>
                <div class="navigation-drawer-section">
                    <div class="navigation-drawer-label">
                        {{ labels.menu }}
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
                        <span>{{ isDark ? labels.lightMode : labels.darkMode }}</span>
                    </AColorModeSwitcher>
                </div>
            </template>
        </PageSidebar>
    </VCDrawer>
</template>
