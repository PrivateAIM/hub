<!--
  - Copyright (c) 2021-2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script setup lang="ts">
import { AEntityCollectionSort, APagination, composeFilters } from '@authup/client-web-components';
import { injectStore, storeToRefs } from '@authup/client-web-kit';
import { FAnalyses, resolveAnalysisState } from '@privateaim/client-vue';
import type { Analysis, Project } from '@privateaim/core-kit';
import { PermissionName } from '@privateaim/kit';
import type { QueryBuildInput } from '@rapiq/core';
import {
    VCFilterChoice,
    VCFilterField,
    VCFilterLayout,
    VCFilterPanel,
    VCFilterSearch,
    VCFilterSelect,
} from '@vuecs/filters';
import type { TableColumn } from '@vuecs/table';
import { withSortableColumns } from '@vuecs/table';
import { computed, useTemplateRef, watch } from 'vue';
import { definePageMeta } from '#imports';
import AnalysisCreatorFilter from '../../../../components/project/AnalysisCreatorFilter.vue';
import AnalysisNodeFilter from '../../../../components/project/AnalysisNodeFilter.vue';
import ProjectAnalysisTable from '../../../../components/project/ProjectAnalysisTable.vue';
import ProjectTiles from '../../../../components/project/ProjectTiles.vue';
import type { ProjectTile } from '../../../../components/project/types';
import { ANALYSIS_STAGE_OPTIONS, ANALYSIS_STATUS_OPTIONS, buildAnalysisFilters } from '../../../../composables/analysis-filters';
import { useCollectionView, useCollectionViewList } from '../../../../composables/collection-view';
import { useFinishedNodes } from '../../../../composables/finished-nodes';
import { useListState } from '../../../../composables/list-state';
import { injectProjectAnalyses } from '../../../../composables/project-analyses';
import { LayoutKey, LayoutNavigationID } from '../../../../config/layout';

definePageMeta({
    [LayoutKey.REQUIRED_LOGGED_IN]: true,
    [LayoutKey.NAVIGATION_ID]: LayoutNavigationID.DEFAULT,
    [LayoutKey.REQUIRED_PERMISSIONS]: [
        PermissionName.ANALYSIS_READ,
        PermissionName.ANALYSIS_CREATE,
        PermissionName.ANALYSIS_UPDATE,
        PermissionName.ANALYSIS_DELETE,

        PermissionName.ANALYSIS_RESULT_READ,

        PermissionName.ANALYSIS_EXECUTION_START,
        PermissionName.ANALYSIS_EXECUTION_STOP,
    ],
});

const props = defineProps<{ entity: Project }>();

// Only keys the analysis endpoint allows (and indexes) are sortable.
const SORT_KEYS = ['displayName', 'updatedAt'];

const { userId } = storeToRefs(injectStore());

const {
    counts, 
    refresh, 
    revision, 
} = injectProjectAnalyses();

const tiles = computed<ProjectTile[]>(() => [
    {
        key: 'analyses',
        label: 'Analyses',
        value: counts.value.analyses,
    },
    {
        key: 'progress',
        label: 'In progress',
        value: counts.value.progress,
    },
    {
        key: 'finished',
        label: 'Finished',
        value: counts.value.finished,
        tone: 'success',
    },
    {
        key: 'failed',
        label: 'Failed',
        value: counts.value.failed,
        tone: 'error',
    },
]);

const view = useCollectionView({
    filters: ['q', 'in', 'status', 'stage', 'node', 'creator'],
    sort: {
        allowed: SORT_KEYS,
        fallback: [{ key: 'updatedAt', direction: 'desc' }],
        multiple: true,
    },
});

const {
    filter, 
    pagination, 
    sort, 
} = view;
const { active, values } = filter;

const conditions = computed(() => buildAnalysisFilters(values.value, { userId: userId.value }));

const query = computed<QueryBuildInput<Analysis, 3>>(() => ({
    filters: composeFilters({ projectId: props.entity.id }, conditions.value),
    relations: { masterImage: true },
    sorts: view.sorts.value,
}));

const list = useTemplateRef<{ data: Analysis[] }>('list');
const { loadOnSetup, reload } = useCollectionViewList(view, query, list);

watch(revision, () => reload());

const getFinishedNodes = useFinishedNodes(() => list.value?.data);

const getFinishedShare = (entity: Analysis) => {
    const finished = getFinishedNodes(entity.id);

    return finished && entity.nodes ? Math.min(100, (finished / entity.nodes) * 100) : 0;
};

const { isBusy, isLoaded } = useListState();

const emptyText = computed(() => (conditions.value.length > 0 ? 'No analyses match these filters' : 'No analyses yet'));

const columns: TableColumn<Analysis>[] = withSortableColumns([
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
        key: 'nodes',
        label: 'Nodes finished',
        headerClass: 'text-left',
        cellClass: 'text-left',
    },
    {
        key: 'updatedAt',
        label: 'Updated',
        initialSortDirection: 'desc',
        headerClass: 'text-right',
        cellClass: 'text-right',
    },
    {
        key: 'options',
        label: '',
        cellClass: 'text-right',
    },
], SORT_KEYS);

const searchFields = [
    { value: 'name', label: 'Name' },
    { value: 'displayName', label: 'Display name' },
];
</script>
<template>
    <VCFilterLayout placement="right">
        <div class="flex flex-col gap-3">
            <ProjectTiles :tiles="tiles" />

            <FAnalyses
                ref="list"
                :query="query"
                :load-on-setup="loadOnSetup"
                :no-more="false"
                @deleted="refresh"
            >
                <template #header>
                    <AEntityCollectionSort
                        :view="view"
                        :columns="columns"
                    />
                </template>
                <template #body="page">
                    <ProjectAnalysisTable
                        v-model:sort="sort"
                        :data="page.data"
                        :columns="columns"
                        :busy="isBusy(page)"
                        :empty="isLoaded(page) ? emptyText : 'The analyses are not available.'"
                        @deleted="page.deleted"
                        @updated="page.updated"
                    >
                        <template #cell-nodes="{ row }">
                            <div
                                class="flex items-center gap-2 text-sm text-fg-muted"
                                :title="`${getFinishedNodes(row.id) ?? '–'} of ${row.nodes} nodes finished`"
                            >
                                <span
                                    aria-hidden="true"
                                    class="h-1.5 w-14 overflow-hidden rounded-full bg-bg-muted"
                                >
                                    <span
                                        class="block h-full"
                                        :class="resolveAnalysisState(row) === 'failed' ? 'bg-error-600' : 'bg-success-600'"
                                        :style="{ width: `${getFinishedShare(row)}%` }"
                                    />
                                </span>
                                <span class="tabular-nums">{{ getFinishedNodes(row.id) ?? '–' }}/{{ row.nodes }}</span>
                            </div>
                        </template>
                    </ProjectAnalysisTable>
                </template>
                <template #footer="page">
                    <!-- the live total: a deletion lowers it, not meta.total -->
                    <APagination
                        :busy="page.busy"
                        :total="page.total"
                        :state="pagination"
                        :clamp-page="true"
                    />
                </template>
            </FAnalyses>
        </div>
        <template #filters>
            <VCFilterPanel
                :active="active"
                @reset="filter.reset"
            >
                <VCFilterSearch
                    :model-value="values.q"
                    :field="values.in"
                    :fields="searchFields"
                    @update:model-value="filter.set({ q: $event })"
                    @update:field="filter.set({ in: $event })"
                />
                <VCFilterField label="Status">
                    <VCFilterChoice
                        v-bind="filter.bind('status')"
                        :options="ANALYSIS_STATUS_OPTIONS"
                        label="Status"
                        class="max-w-full flex-wrap"
                        :theme-variant="{ size: 'sm' }"
                    />
                </VCFilterField>
                <VCFilterField label="Stage">
                    <VCFilterSelect
                        v-bind="filter.bind('stage')"
                        :options="ANALYSIS_STAGE_OPTIONS"
                        any-label="Any stage"
                        label="Stage"
                    />
                </VCFilterField>
                <AnalysisNodeFilter
                    v-bind="filter.bind('node')"
                    :project-id="entity.id"
                />
                <AnalysisCreatorFilter v-bind="filter.bind('creator')" />
            </VCFilterPanel>
        </template>
    </VCFilterLayout>
</template>
