<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script setup lang="ts">
import { injectCoreHTTPClient } from '@privateaim/client-vue';
import { getManyAll } from '@privateaim/core-http-kit';
import { VCFilterField, VCFilterSelect } from '@vuecs/filters';
import { useFilterOptions } from '../../../composables/collection/filter-options';

/** Filter by a node of the project. */
const props = defineProps<{
    /** The id of the node, empty for any. */
    modelValue: string,
    projectId: string,
    /** Offer the nodes of this realm only. */
    realmId?: string,
}>();

const emit = defineEmits<{ 'update:modelValue': [value: string] }>();

const api = injectCoreHTTPClient();

const options = useFilterOptions(async () => {
    const items = await getManyAll((pagination) => api.projectNode.getMany({
        filters: {
            projectId: props.projectId,
            ...(props.realmId ? { nodeRealmId: props.realmId } : {}),
        },
        relations: { node: true },
        sorts: 'node.name',
        pagination,
    }));

    return items.map((item) => ({ value: item.nodeId, label: item.node?.name ?? item.nodeId }));
});
</script>
<template>
    <VCFilterField label="Node">
        <VCFilterSelect
            :model-value="modelValue"
            :options="options"
            any-label="Any node"
            label="Node"
            @update:model-value="emit('update:modelValue', $event)"
        />
    </VCFilterField>
</template>
