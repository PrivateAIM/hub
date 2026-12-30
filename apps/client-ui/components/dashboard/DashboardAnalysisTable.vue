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
import ProjectAnalysisTable from '../entities/project/ProjectAnalysisTable.vue';
import type { DashboardAnalysisView } from './types';

const props = defineProps<{
    /** Undefined until they are known. */
    data?: Analysis[],
    view: DashboardAnalysisView,
    /** Whether they could not be read. */
    failed?: boolean,
}>();

const columns: TableColumn<Analysis>[] = [
    {
        key: 'displayName',
        label: 'Name',
        headerClass: 'text-left w-[24%]',
        cellClass: 'text-left',
    },
    {
        key: 'progress',
        label: 'Progress',
        headerClass: 'text-left w-[62%]',
        cellClass: 'text-left',
    },
    {
        key: 'updatedAt',
        label: 'Updated',
        headerClass: 'text-right',
        cellClass: 'text-right sm:whitespace-nowrap',
    },
];

const empty = computed(() => {
    if (!props.data) {
        return 'The analyses are not available.';
    }

    return props.view === 'progress' ? 'No analysis is running' : 'No analyses yet';
});
</script>
<template>
    <!-- busy until the first answer, also on the server; a refresh keeps the rows -->
    <ProjectAnalysisTable
        class="min-w-[32rem]!"
        :data="data ?? []"
        :columns="columns"
        :busy="!data && !failed"
        :empty="empty"
        wide
    >
        <template #cell-displayName="{ row }">
            <VCLink
                :to="'/analyses/' + row.id"
                class="block max-w-44 sm:max-w-80 truncate font-bold"
            >
                <FDisplayName
                    :name="row.name"
                    :display-name="row.displayName"
                />
            </VCLink>
            <span
                v-if="row.project"
                class="block max-w-44 sm:max-w-80 truncate text-xs text-fg-muted"
            >in {{ row.project.displayName || row.project.name }}</span>
        </template>
    </ProjectAnalysisTable>
</template>
