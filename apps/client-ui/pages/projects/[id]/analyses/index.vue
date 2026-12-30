<!--
  - Copyright (c) 2021-2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script setup lang="ts">
import { AEntityCollectionSort, APagination, composeFilters } from '@authup/client-web-components';
import { injectStore, storeToRefs } from '@authup/client-web-kit';
import { FAnalyses } from '@privateaim/client-vue';
import type { Analysis, Project } from '@privateaim/core-kit';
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
import ProjectAnalysisCreatorFilter from '../../../../components/entities/project/ProjectAnalysisCreatorFilter.vue';
import ProjectAnalysisNodeFilter from '../../../../components/entities/project/ProjectAnalysisNodeFilter.vue';
import ProjectAnalysisTable from '../../../../components/entities/project/ProjectAnalysisTable.vue';
import ProjectStatsCards from '../../../../components/entities/project/ProjectStatsCards.vue';
import { buildAnalysisStatsCards } from '../../../../components/entities/project/helpers';
import { ANALYSIS_STAGE_OPTIONS, ANALYSIS_STATUS_OPTIONS, buildAnalysisFilters } from '../../../../composables/entities/analysis/filters';
import { useCollectionView, useCollectionViewList } from '../../../../composables/collection/view';
import { useListState } from '../../../../composables/collection/list-state';
import { injectProjectAnalyses } from '../../../../composables/entities/project/analyses';
import { LayoutKey, LayoutNavigationID } from '../../../../config/layout';
import { PROJECT_ANALYSES_PERMISSIONS } from '../../../../config/project';

definePageMeta({
    [LayoutKey.REQUIRED_LOGGED_IN]: true,
    [LayoutKey.NAVIGATION_ID]: LayoutNavigationID.DEFAULT,
    [LayoutKey.REQUIRED_PERMISSIONS]: PROJECT_ANALYSES_PERMISSIONS,
});

const props = defineProps<{ entity: Project }>();

// Only keys the analysis endpoint allows (and indexes) are sortable.
const SORT_KEYS = ['displayName', 'updatedAt'];

const { userId } = storeToRefs(injectStore());

const {
    counts, 
    demandStates, 
    refreshMembership, 
    revision, 
} = injectProjectAnalyses();

demandStates();

const statsCards = computed(() => buildAnalysisStatsCards(counts.value));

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

// a value the panel does not offer is ignored
const status = computed(() => ANALYSIS_STATUS_OPTIONS.find((option) => option.value === values.value.status)?.value ?? '');

const conditions = computed(() => buildAnalysisFilters(values.value, { userId: userId.value }));

const query = computed<QueryBuildInput<Analysis, 3>>(() => ({
    filters: composeFilters({ projectId: props.entity.id }, conditions.value),
    relations: { masterImage: true },
    sorts: view.sorts.value,
}));

const list = useTemplateRef('list');
const { loadOnSetup, reload } = useCollectionViewList(view, query, list);

watch(revision, () => reload());

const { isBusy, isLoaded } = useListState();

const emptyText = computed(() => (conditions.value.length > 0 ? 'No analyses match these filters' : 'No analyses yet'));

const columns: TableColumn<Analysis>[] = withSortableColumns([
    {
        key: 'displayName',
        label: 'Name',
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
        <!-- the gap between the parts of a list page -->
        <div class="flex flex-col gap-[1.7rem]">
            <ProjectStatsCards
                :cards="statsCards"
                :selected="status"
                @select="filter.set({ status: $event })"
            />

            <FAnalyses
                ref="list"
                :query="query"
                :realm-id="entity.realmId"
                :load-on-setup="loadOnSetup"
                :no-more="false"
                @deleted="refreshMembership"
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
                    />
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
                <ProjectAnalysisNodeFilter
                    v-bind="filter.bind('node')"
                    :project-id="entity.id"
                />
                <ProjectAnalysisCreatorFilter v-bind="filter.bind('creator')" />
            </VCFilterPanel>
        </template>
    </VCFilterLayout>
</template>
