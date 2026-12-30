<!--
  - Copyright (c) 2021-2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script setup lang="ts">
import { usePermissionCheck } from '@authup/client-web-kit';
import { VCIcon } from '@vuecs/icon';
import { definePageMeta } from '#imports';
import NodeHealth from '../../components/entities/node/NodeHealth.vue';
import { ADMIN_NODES_PERMISSIONS, LayoutKey, LayoutNavigationID } from '../../config/layout';

definePageMeta({
    [LayoutKey.NAVIGATION_ID]: LayoutNavigationID.ADMIN,
    [LayoutKey.REQUIRED_LOGGED_IN]: true,
});

const canOpenNodes = usePermissionCheck({ name: ADMIN_NODES_PERMISSIONS });
</script>
<template>
    <div>
        <div class="mb-3">
            <h1 class="title no-border mb-0">
                <VCIcon
                    name="fa6-solid:gear"
                    class="me-1"
                /> Admin
            </h1>
            <p class="mt-1 text-sm text-fg-muted">
                Realm, access and platform services
            </p>
        </div>
        <NodeHealth v-if="canOpenNodes" />
    </div>
</template>
