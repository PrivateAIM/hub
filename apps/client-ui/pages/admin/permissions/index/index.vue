<!--
  - Copyright (c) 2024-2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import type { Permission } from '@authup/core-kit';
import { APermissionsView } from '@authup/client-web-components';
import { defineNuxtComponent } from '#app';

export default defineNuxtComponent({
    components: { APermissionsView },
    emits: ['deleted'],
    setup(_props, { emit }) {
        return {
            handleDeleted: (entity: Permission) => emit('deleted', entity),
            recordTo: (row: Permission) => `/admin/permissions/${row.id}`,
        };
    },
});
</script>
<template>
    <APermissionsView
        :record-to="recordTo"
        @deleted="handleDeleted"
    />
</template>
