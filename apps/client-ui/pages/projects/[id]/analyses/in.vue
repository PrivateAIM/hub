<!--
  - Copyright (c) 2021-2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script setup lang="ts">
import {
    AEntityCollectionSort,
    APagination,
    ARealm,
    composeFilters,
} from '@authup/client-web-components';
import { injectStore, storeToRefs } from '@authup/client-web-kit';
import {
    ANALYSIS_STEP_LABEL,
    FAnalysisNodes,
    FDisplayName,
    FNodeAvatar,
    resolveAnalysisNodeApprovalState,
} from '@privateaim/client-vue';
import type { AnalysisNode, Project } from '@privateaim/core-kit';
import type { QueryBuildInput } from '@rapiq/core';
import {
    VCFilterChoice,
    VCFilterField,
    VCFilterLayout,
    VCFilterPanel,
    VCFilterSearch,
    VCFilterSelect,
} from '@vuecs/filters';
import { VCLink } from '@vuecs/link';
import type { TableColumn } from '@vuecs/table';
import { VCTable, VCTableEmpty, VCTableLoading } from '@vuecs/table';
import { VCTimeago } from '@vuecs/timeago';
import { computed, useTemplateRef, watch } from 'vue';
import { definePageMeta, useToast } from '#imports';
import ProjectAnalysisNodeFilter from '../../../../components/entities/project/ProjectAnalysisNodeFilter.vue';
import ProjectAnalysisRealmFilter from '../../../../components/entities/project/ProjectAnalysisRealmFilter.vue';
import ProjectAnalysisRequestDecision from '../../../../components/entities/project/ProjectAnalysisRequestDecision.vue';
import ProjectStatsCards from '../../../../components/entities/project/ProjectStatsCards.vue';
import { TONE_CLASS, describeRequestExecution } from '../../../../components/entities/project/helpers';
import type { ProjectStatsCard } from '../../../../components/entities/project/types';
import { ANALYSIS_STAGE_OPTIONS, buildAnalysisFilters } from '../../../../composables/entities/analysis/filters';
import { useApprovalFilter, useCollectionView, useCollectionViewList } from '../../../../composables/collection/view';
import { useListState } from '../../../../composables/collection/list-state';
import { injectProjectAnalyses } from '../../../../composables/entities/project/analyses';
import { injectProjectRequests } from '../../../../composables/entities/project/requests';
import { LayoutKey, LayoutNavigationID } from '../../../../config/layout';
import { PROJECT_REQUESTS_PERMISSIONS } from '../../../../config/project';

definePageMeta({
    [LayoutKey.REQUIRED_LOGGED_IN]: true,
    [LayoutKey.NAVIGATION_ID]: LayoutNavigationID.DEFAULT,
    [LayoutKey.REQUIRED_PERMISSIONS]: PROJECT_REQUESTS_PERMISSIONS,
});

const props = defineProps<{ entity: Project }>();

const { realmId } = storeToRefs(injectStore());

const toast = useToast();
const analyses = injectProjectAnalyses();
const requests = injectProjectRequests();

const statsCards = computed<ProjectStatsCard[]>(() => [
    {
        key: 'pending',
        label: 'Pending',
        value: requests.counts.value.pending,
        tone: 'warning',
    },
    {
        key: 'approved',
        label: 'Approved',
        value: requests.counts.value.approved,
        tone: 'success',
    },
    {
        key: 'rejected',
        label: 'Rejected',
        value: requests.counts.value.rejected,
        tone: 'error',
    },
]);

const view = useCollectionView({
    filters: ['q', 'in', 'approval', 'stage', 'node', 'realm'],
    sort: {
        allowed: ['createdAt', 'updatedAt'],
        fallback: [{ key: 'updatedAt', direction: 'desc' }],
        multiple: true,
    },
});

const { filter, pagination } = view;
const { active, values } = filter;

const approval = useApprovalFilter(filter, 'approval');
const { options: approvalOptions, value: approvalValue } = approval;

const conditions = computed(() => buildAnalysisFilters(values.value, { target: 'request' }));

const query = computed<QueryBuildInput<AnalysisNode, 3>>(() => ({
    relations: {
        node: true,
        analysis: true,
    },
    filters: composeFilters(
        { analysis: { projectId: props.entity.id } },
        [approval.condition.value, ...conditions.value],
    ),
    sorts: view.sorts.value,
}));

const list = useTemplateRef('list');
const { loadOnSetup, reload } = useCollectionViewList(view, query, list);

watch([requests.revision, analyses.revision], () => reload());

// a decision moves the request to another status
const handleDecided = () => {
    analyses.refresh();

    return Promise.all([reload(), requests.load()]);
};

const handleFailed = (error: Error) => {
    toast.show({ variant: 'warning', body: error.message });
};

const { isBusy, isLoaded } = useListState();

const emptyText = computed(() => {
    if (conditions.value.length > 0 || (approvalValue.value && approvalValue.value !== 'pending')) {
        return 'No analyses match these filters';
    }

    return approvalValue.value ? 'No analysis waits for a decision' : 'No analyses yet';
});

const columns: TableColumn<AnalysisNode>[] = [
    {
        key: 'analysis',
        label: 'Name',
        headerClass: 'text-left',
        cellClass: 'text-left',
    },
    {
        key: 'node',
        label: 'Node',
        headerClass: 'text-left',
        cellClass: 'text-left',
    },
    {
        key: 'artifactTag',
        label: 'Image',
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
        key: 'decision',
        label: 'Decision',
        headerClass: 'text-right',
        cellClass: 'text-right',
    },
];

// The table has no column for these; they feed the sort bar only.
const sortColumns: TableColumn[] = [
    {
        key: 'createdAt',
        label: 'Received',
        sortable: true,
        initialSortDirection: 'desc',
    },
    {
        key: 'updatedAt',
        label: 'Updated',
        sortable: true,
        initialSortDirection: 'desc',
    },
];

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
                :selected="approvalValue"
                @select="approvalValue = $event"
            />

            <FAnalysisNodes
                ref="list"
                target="analysis"
                direction="in"
                :realm-id="realmId"
                :query="query"
                :load-on-setup="loadOnSetup"
                :no-more="false"
            >
                <template #header>
                    <AEntityCollectionSort
                        :view="view"
                        :columns="sortColumns"
                    />
                </template>
                <template #body="page">
                    <!-- VCTable renders its rows without a key, so a re-ordered
                         page reuses each row's cells: stateful cells are keyed. -->
                    <VCTable
                        class="min-w-[48rem]"
                        aria-label="Incoming analyses"
                        :data="page.data"
                        :columns="columns"
                        :busy="isBusy(page)"
                        scrollable
                    >
                        <template #cell-analysis="{ row }">
                            <div
                                class="max-w-64 border-s-[3px] ps-2.5"
                                :class="resolveAnalysisNodeApprovalState(row) === 'pending' ? 'border-status-waiting' : 'border-transparent'"
                            >
                                <VCLink
                                    :to="'/analyses/' + row.analysisId"
                                    class="block truncate font-bold"
                                >
                                    <FDisplayName
                                        :name="row.analysis?.name ?? row.analysisId"
                                        :display-name="row.analysis?.displayName"
                                    />
                                </VCLink>
                                <span class="block truncate text-xs text-fg-muted">
                                    from
                                    <ARealm
                                        :key="row.analysisRealmId"
                                        :entity-id="row.analysisRealmId"
                                    >
                                        <template #default="scope">
                                            <span class="font-mono">{{ scope?.data?.name ?? row.analysisRealmId }}</span>
                                        </template>
                                        <template #error>
                                            <span class="font-mono">{{ row.analysisRealmId }}</span>
                                        </template>
                                    </ARealm>
                                    · <VCTimeago :datetime="row.createdAt" />
                                </span>
                                <span
                                    v-if="row.comment"
                                    class="block truncate text-xs text-fg-muted"
                                    :title="row.comment"
                                >“{{ row.comment }}”</span>
                            </div>
                        </template>
                        <template #cell-node="{ row }">
                            <div class="flex items-center gap-2">
                                <FNodeAvatar
                                    :name="row.node?.name ?? row.nodeId"
                                    :status="resolveAnalysisNodeApprovalState(row)"
                                />
                                <span class="max-w-28 truncate font-mono text-xs">{{ row.node?.name ?? row.nodeId }}</span>
                            </div>
                        </template>
                        <template #cell-artifactTag="{ row }">
                            <span
                                class="block max-w-32 truncate font-mono text-xs text-fg-muted"
                                :title="row.artifactTag ?? undefined"
                            >{{ row.artifactTag ?? '–' }}</span>
                        </template>
                        <template #cell-progress="{ row }">
                            <!-- one round, to describe the row once -->
                            <span
                                v-for="{ step, status, tone } in [describeRequestExecution(row)]"
                                :key="step"
                                class="whitespace-nowrap text-xs font-semibold"
                            >
                                {{ ANALYSIS_STEP_LABEL[step] }}:
                                <span :class="TONE_CLASS[tone]">{{ status }}</span>
                            </span>
                        </template>
                        <template #cell-decision="{ row }">
                            <ProjectAnalysisRequestDecision
                                :key="row.id"
                                :entity="row"
                                @updated="handleDecided"
                                @failed="handleFailed"
                            />
                        </template>
                        <VCTableLoading />
                        <VCTableEmpty :content="isLoaded(page) ? emptyText : 'The analyses are not available.'" />
                    </VCTable>
                </template>
                <template #footer="page">
                    <APagination
                        :busy="page.busy"
                        :total="page.total"
                        :state="pagination"
                        :clamp-page="true"
                    />
                </template>
            </FAnalysisNodes>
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
                        v-model="approvalValue"
                        :options="approvalOptions"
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
                    :realm-id="realmId"
                />
                <ProjectAnalysisRealmFilter v-bind="filter.bind('realm')" />
            </VCFilterPanel>
        </template>
    </VCFilterLayout>
</template>
