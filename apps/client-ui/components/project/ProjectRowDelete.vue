<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script setup lang="ts">
import { usePermissionCheck } from '@authup/client-web-kit';
import { FEntityDelete, toCheckRealm } from '@privateaim/client-vue';
import type { PermissionName } from '@privateaim/kit';

/**
 * The delete button of one table row, shown when `permission` reaches the
 * realm of the record. Key it by the row id.
 */
const props = defineProps<{
    entityId: string,
    entityType: 'analysis' | 'projectNode',
    permission: `${PermissionName}`,
    realmId: string | null | undefined,
}>();

const emit = defineEmits<{ deleted: [] }>();

const canDelete = usePermissionCheck(() => ({
    name: props.permission,
    realm: toCheckRealm(props.realmId),
}));
</script>
<template>
    <FEntityDelete
        v-if="canDelete"
        :with-text="false"
        :entity-id="entityId"
        :entity-type="entityType"
        size="sm"
        @deleted="emit('deleted')"
    />
</template>
