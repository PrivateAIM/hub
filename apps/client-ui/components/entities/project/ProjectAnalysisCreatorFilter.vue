<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script setup lang="ts">
import { usePerformerSearchOptions } from '@authup/client-web-components';
import { usePermissionCheck } from '@authup/client-web-kit';
import { PermissionName } from '@authup/core-kit';
import { VCFilterField, VCFilterSelect } from '@vuecs/filters';
import { VCFormSelectSearch } from '@vuecs/forms';
import { computed, onMounted, ref } from 'vue';
import { ANALYSIS_CREATOR_ME } from '../../../composables/entities/analysis/filters';

/**
 * Filter by who created an analysis: anyone or the user, and any other user
 * for those who may read them.
 */
const props = defineProps<{
    /** `me` or the id of a user, empty for anyone. */
    modelValue: string,
}>();

const emit = defineEmits<{ 'update:modelValue': [value: string] }>();

const canSearch = usePermissionCheck({ name: PermissionName.USER_READ });

const term = ref('');

// The matches are not hydrated, so the server must not start to read them.
const mounted = ref(false);

onMounted(() => {
    mounted.value = true;
});

const enabled = computed(() => mounted.value && canSearch.value);

const { options: users, busy } = usePerformerSearchOptions({
    type: 'user',
    term,
    selected: () => (enabled.value && props.modelValue !== ANALYSIS_CREATOR_ME ? props.modelValue : undefined),
    enabled,
});

const options = computed(() => [{ value: ANALYSIS_CREATOR_ME, label: 'Me' }, ...users.value]);
</script>
<template>
    <VCFilterField label="Creator">
        <VCFormSelectSearch
            v-if="canSearch"
            :model-value="modelValue || null"
            :options="options"
            :busy="busy"
            placeholder="Anyone"
            aria-label="Creator"
            clear-label="Anyone"
            clearable
            remote
            @update:search="term = $event ?? ''"
            @update:model-value="emit('update:modelValue', typeof $event === 'string' ? $event : '')"
        />
        <VCFilterSelect
            v-else
            :model-value="modelValue"
            :options="options"
            any-label="Anyone"
            label="Creator"
            @update:model-value="emit('update:modelValue', $event)"
        />
    </VCFilterField>
</template>
