<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import { injectStore, storeToRefs } from '@authup/client-web-kit';
import { VCButton } from '@vuecs/button';
import { VCAlert } from '@vuecs/elements';
import { defineNuxtComponent } from '#app';
import { computed, useRoute } from '#imports';
import { isAdminPath } from '../../config/layout';

/**
 * Says on the admin pages that they show another realm than the session's
 * own, with the way back.
 */
export default defineNuxtComponent({
    components: { VCAlert, VCButton },
    setup() {
        const store = injectStore();
        const { realm, realmManagement } = storeToRefs(store);
        const route = useRoute();

        const labelOf = (input: { name: string, displayName?: string | null } | null | undefined) => (input ?
            input.displayName || input.name :
            '');

        return {
            managedLabel: computed(() => labelOf(realmManagement.value)),
            ownLabel: computed(() => labelOf(realm.value)),
            reset: () => {
                if (realm.value) {
                    store.setRealmManagement(realm.value);
                }
            },
            visible: computed(() => isAdminPath(route.path) &&
                !!realm.value &&
                !!realmManagement.value &&
                realm.value.id !== realmManagement.value.id),
        };
    },
});
</script>
<template>
    <VCAlert
        v-if="visible"
        class="realm-notice"
        color="warning"
        variant="soft"
        size="sm"
        align="center"
        role="status"
    >
        <!-- one element: the alert body lays its children out as a column -->
        <span>You are managing <strong>{{ managedLabel }}</strong>, not your own realm.</span>
        <template #actions>
            <VCButton
                size="xs"
                color="warning"
                variant="outline"
                @click="reset"
            >
                Back to {{ ownLabel }}
            </VCButton>
        </template>
    </VCAlert>
</template>
