<!--
  - Copyright (c) 2021-2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">

import { VCButton } from '@vuecs/button';
import { VCAlert } from '@vuecs/elements';
import { VCAlertDialogProvider, VCToastProvider } from '@vuecs/overlays';
import PageHeader from '../components/layout/header.vue';
import PageNavigationDrawer from '../components/layout/navigation-drawer.vue';
import PageRealmNotice from '../components/layout/realm-notice.vue';
import PageSidebar from '../components/layout/sidebar.vue';
import PageFooter from '../components/layout/footer.vue';
import { defineNuxtComponent } from '#app';
import { ref, useRoute, watch } from '#imports';

export default defineNuxtComponent({
    components: {
        PageHeader,
        PageNavigationDrawer,
        PageRealmNotice,
        PageSidebar,
        PageFooter,
        VCAlert,
        VCAlertDialogProvider,
        VCButton,
        VCToastProvider,
    },
    setup() {
        // The boundary sits in the persistent layout: a navigation does not
        // remount it, so it is cleared here, or the next page stays hidden
        // behind the fallback until "Retry".
        const boundary = ref<{ clearBoundaryError: () => void } | null>(null);
        const route = useRoute();

        watch(() => route.path, () => {
            boundary.value?.clearBoundaryError();
        });

        const navigationOpen = ref(false);

        return { boundary, navigationOpen };
    },
});
</script>

<template>
    <VCToastProvider>
        <div id="app">
            <PageHeader
                :navigation-open="navigationOpen"
                @open-navigation="navigationOpen = true"
            />
            <!--
                Small screens navigate through this drawer (the header's
                trigger opens it); from 768px the sidebar is in flow.
            -->
            <PageNavigationDrawer v-model:open="navigationOpen" />
            <div class="page-wrapper">
                <PageSidebar />
                <div class="page-content">
                    <PageRealmNotice />
                    <!--
                        A page that throws while rendering (on the server too,
                        `experimental.ssrErrorBoundary`) keeps the header and
                        sidebar usable. `retry-on-client` renders the page once
                        more after hydration. A record page's `createError` runs
                        after its `navigateTo`, so the redirect still happens.
                    -->
                    <NuxtErrorBoundary
                        ref="boundary"
                        retry-on-client
                    >
                        <NuxtPage />
                        <template #error="{ clearBoundaryError }">
                            <VCAlert
                                color="error"
                                variant="soft"
                                class="m-3"
                            >
                                This page could not be displayed.
                                <VCButton
                                    size="sm"
                                    class="ms-2"
                                    @click="clearBoundaryError"
                                >
                                    Retry
                                </VCButton>
                            </VCAlert>
                        </template>
                    </NuxtErrorBoundary>
                </div>
            </div>
            <PageFooter />
        </div>

        <!--
            Single host for the imperative useAlertDialog() confirmation API
            (e.g. <FEntityDelete>'s delete prompt and the assignment toggles'
            removal prompt). The AlertDialogManager is provided app-wide by
            `app.use(installOverlays)` in plugins/vuecs.ts, so this host can sit
            anywhere under the shell and still drain confirmations from every
            page — it is not a Reka context provider like <VCToastProvider>
            (which is why it nests here without being scoped to any subtree).
        -->
        <VCAlertDialogProvider />
    </VCToastProvider>
</template>
<style>
#__nuxt,
#__layout,
#app {
    height: 100%;
}
</style>
