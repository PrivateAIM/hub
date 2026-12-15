<!--
  - Copyright (c) 2024-2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import type { Policy } from '@authup/core-kit';
import { APoliciesView } from '@authup/client-web-components';
import { defineNuxtComponent } from '#app';

export default defineNuxtComponent({
    components: { APoliciesView },
    emits: ['deleted'],
    setup(_props, { emit }) {
        return {
            handleDeleted: (entity: Policy) => emit('deleted', entity),
            recordTo: (row: Policy) => `/admin/policies/${row.id}`,
        };
    },
});
</script>
<template>
    <APoliciesView
        :record-to="recordTo"
        @deleted="handleDeleted"
    />
</template>
