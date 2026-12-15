<!--
  - Copyright (c) 2024-2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import type { User } from '@authup/core-kit';
import { AUsersView } from '@authup/client-web-components';
import { defineNuxtComponent } from '#app';

export default defineNuxtComponent({
    components: { AUsersView },
    emits: ['deleted'],
    setup(_props, { emit }) {
        return {
            handleDeleted: (entity: User) => emit('deleted', entity),
            recordTo: (row: User) => `/admin/users/${row.id}`,
        };
    },
});
</script>
<template>
    <AUsersView
        :record-to="recordTo"
        @deleted="handleDeleted"
    />
</template>
