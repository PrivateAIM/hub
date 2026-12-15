<!--
  - Copyright (c) 2024-2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import type { Client } from '@authup/core-kit';
import { AClientsView } from '@authup/client-web-components';
import { defineNuxtComponent } from '#app';

export default defineNuxtComponent({
    components: { AClientsView },
    emits: ['deleted'],
    setup(_props, { emit }) {
        return {
            handleDeleted: (entity: Client) => emit('deleted', entity),
            recordTo: (row: Client) => `/admin/clients/${row.id}`,
        };
    },
});
</script>
<template>
    <AClientsView
        :record-to="recordTo"
        @deleted="handleDeleted"
    />
</template>
