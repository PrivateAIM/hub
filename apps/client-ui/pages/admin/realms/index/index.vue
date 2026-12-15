<!--
  - Copyright (c) 2024-2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import type { Realm } from '@authup/core-kit';
import { ARealmsView } from '@authup/client-web-components';
import { defineNuxtComponent } from '#app';

export default defineNuxtComponent({
    components: { ARealmsView },
    emits: ['deleted'],
    setup(_props, { emit }) {
        return {
            handleDeleted: (entity: Realm) => emit('deleted', entity),
            recordTo: (row: Realm) => `/admin/realms/${row.id}`,
        };
    },
});
</script>
<template>
    <ARealmsView
        :record-to="recordTo"
        @deleted="handleDeleted"
    />
</template>
