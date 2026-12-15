<!--
  - Copyright (c) 2021-2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import { StoreAuthStatus, injectStore, storeToRefs } from '@authup/client-web-kit';
import { VCCountdown } from '@vuecs/countdown';
import { VCIcon } from '@vuecs/icon';
import { defineNuxtComponent } from '#app';
import { computed } from '#imports';
import SidebarNav from './sidebar-nav.vue';

export default defineNuxtComponent({
    components: {
        SidebarNav,
        VCCountdown,
        VCIcon,
    },
    setup() {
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

        return {
            authenticated,
            tokenExpiresIn,
        };
    },
});
</script>
<template>
    <div class="page-sidebar">
        <SidebarNav />

        <div class="mt-auto">
            <div
                v-if="authenticated"
                class="font-light flex flex-col ms-3 me-3 mb-1 mt-auto"
            >
                <small class="countdown-text">
                    <VCCountdown
                        :time="tokenExpiresIn"
                    >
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
    </div>
</template>
<style scoped>
.countdown-text {
    color: #aeb2b7;
}
</style>
