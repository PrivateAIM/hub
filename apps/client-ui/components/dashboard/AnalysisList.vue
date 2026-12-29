<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script setup lang="ts">
import { FDisplayName } from '@privateaim/client-vue';
import type { Analysis } from '@privateaim/core-kit';
import { VCLink } from '@vuecs/link';
import type { TableColumn } from '@vuecs/table';
import { computed } from 'vue';
import ProjectAnalysisTable from '../project/ProjectAnalysisTable.vue';
import type { AnalysisListView } from './types';

const props = defineProps<{
    /** Undefined until they are known. */
    data?: Analysis[],
    view: AnalysisListView,
    busy?: boolean,
}>();

const columns: TableColumn<Analysis>[] = [
    {
        key: 'displayName',
        label: 'Analysis',
        headerClass: 'text-left',
        cellClass: 'text-left',
    },
    {
        key: 'progress',
        label: 'Progress',
        headerClass: 'text-left',
        cellClass: 'text-left',
    },
    {
        key: 'updatedAt',
        label: 'Updated',
        headerClass: 'text-right',
        cellClass: 'text-right',
    },
];

const empty = computed(() => {
    if (!props.data) {
        return 'The analyses are not available.';
    }

    return props.view === 'progress' ? 'No analysis is in progress' : 'No analyses yet';
});
</script>
<template>
    <!-- a refresh keeps the rows, so only a first load is busy -->
    <ProjectAnalysisTable
        class="min-w-[32rem]!"
        :data="data ?? []"
        :columns="columns"
        :busy="busy && !data"
        :empty="empty"
    >
        <template #cell-displayName="{ row }">
            <VCLink
                :to="'/analyses/' + row.id"
                class="block max-w-44 2xl:max-w-64 truncate font-bold"
            >
                <FDisplayName
                    :name="row.name"
                    :display-name="row.displayName"
                />
            </VCLink>
            <span
                v-if="row.project"
                class="block max-w-44 2xl:max-w-64 truncate text-xs text-fg-muted"
            >in {{ row.project.displayName || row.project.name }}</span>
        </template>
    </ProjectAnalysisTable>
</template>
