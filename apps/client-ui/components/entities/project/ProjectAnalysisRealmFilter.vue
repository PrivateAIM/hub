<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script setup lang="ts">
import { injectHTTPClient } from '@authup/client-web-kit';
import { getManyAll } from '@privateaim/core-http-kit';
import { VCFilterField, VCFilterSelect } from '@vuecs/filters';
import { useFilterOptions } from '../../../composables/collection/filter-options';

/** Filter by the realm that asks for the execution. */
defineProps<{
    /** The id of the realm, empty for any. */
    modelValue: string,
}>();

const emit = defineEmits<{ 'update:modelValue': [value: string] }>();

const client = injectHTTPClient();

const options = useFilterOptions(async () => {
    const realms = await getManyAll((pagination) => client.realm.getMany({ sorts: { name: 'ASC' }, pagination }));

    return realms.map((realm) => ({ value: realm.id, label: realm.displayName || realm.name }));
});
</script>
<template>
    <VCFilterField label="Requested by">
        <VCFilterSelect
            :model-value="modelValue"
            :options="options"
            any-label="Any realm"
            label="Requested by"
            @update:model-value="emit('update:modelValue', $event)"
        />
    </VCFilterField>
</template>
