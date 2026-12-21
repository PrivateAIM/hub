<!--
  - Copyright (c) 2021-2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import { AColorModeSwitcher } from '@authup/client-web-components';
import { useTranslation } from '@authup/client-web-kit';
import { TranslatorTranslationAppKey, TranslatorTranslationNamespace } from '@authup/i18n';
import { VCIcon } from '@vuecs/icon';
import { VCNavItems } from '@vuecs/navigation';
import { useColorMode } from '#imports';
import { defineNuxtComponent } from '#app';
import { useTopNavigation } from '../../composables/top-navigation';
import { LayoutTopNavigationRegistryId } from '../../config/layout';
import Logo from '../svg/Logo';

// The session (account link, logout) lives in the sidebar's foot, so the
// header carries the same controls in both session states.
export default defineNuxtComponent({
    components: {
        AColorModeSwitcher,
        Logo,
        VCIcon,
        VCNavItems,
    },
    props: {
        navigationOpen: {
            type: Boolean,
            default: false,
        },
    },
    emits: ['openNavigation'],
    setup() {
        const { items: topItems, watch: topItemsWatch } = useTopNavigation();
        const { isDark } = useColorMode();

        const openNavigationLabel = useTranslation({
            namespace: TranslatorTranslationNamespace.APP,
            key: TranslatorTranslationAppKey.OPEN_NAVIGATION,
        });

        return {
            isDark,
            openNavigationLabel,
            topItems,
            topItemsWatch,
            topRegistryId: LayoutTopNavigationRegistryId,
        };
    },
});
</script>
<template>
    <div>
        <header class="page-header fixed-top">
            <div class="header-title">
                <button
                    type="button"
                    class="navigation-trigger"
                    aria-haspopup="dialog"
                    :aria-expanded="navigationOpen"
                    :aria-label="openNavigationLabel"
                    @click="$emit('openNavigation')"
                >
                    <VCIcon name="fa6-solid:bars" />
                </button>
                <div class="logo">
                    <Logo :height="32" />
                    <div class="logo-text">
                        <span>H</span>U<span>B</span>
                    </div>
                </div>
            </div>
            <!-- Hidden on small screens: the navigation drawer carries these. -->
            <nav class="page-navbar">
                <div
                    id="page-navbar"
                    class="navbar-content flex grow items-center"
                >
                    <VCNavItems
                        class="flex flex-row! list-none"
                        :data="topItems"
                        :watch="topItemsWatch"
                        registry
                        :registry-id="topRegistryId"
                    />
                    <ul class="flex flex-row! list-none vc-nav-items navbar-gadgets">
                        <li class="vc-nav-item">
                            <AColorModeSwitcher
                                v-model:dark="isDark"
                                class="vc-nav-link"
                            />
                        </li>
                    </ul>
                </div>
            </nav>
        </header>
    </div>
</template>
