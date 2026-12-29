<!--
  - Copyright (c) 2021-2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script setup lang="ts">
import { APagination } from '@authup/client-web-components';
import {
    FAnalyses,
    FProjectNodes,
} from '@privateaim/client-vue';
import type { Analysis, Project, ProjectNode } from '@privateaim/core-kit';
import type { QueryBuildInput } from '@rapiq/core';
import { VCLink } from '@vuecs/link';
import type { TableColumn } from '@vuecs/table';
import {
    computed,
    onMounted,
    ref,
    watch,
} from 'vue';
import { definePageMeta } from '#imports';
import ProjectAnalysisTable from '../../../components/project/ProjectAnalysisTable.vue';
import ProjectDetails from '../../../components/project/ProjectDetails.vue';
import ProjectNodeTable from '../../../components/project/ProjectNodeTable.vue';
import ProjectTiles from '../../../components/project/ProjectTiles.vue';
import type { ProjectTile } from '../../../components/project/types';
import { injectProjectAnalyses } from '../../../composables/project-analyses';
import { LayoutKey, LayoutNavigationID } from '../../../config/layout';

definePageMeta({
    [LayoutKey.REQUIRED_LOGGED_IN]: true,
    [LayoutKey.NAVIGATION_ID]: LayoutNavigationID.DEFAULT,
});

const props = defineProps<{ entity: Project }>();

const LATEST_LIMIT = 3;
const NODES_PAGE_SIZE = 10;

const {
    counts,
    refresh,
    revision,
    visible,
} = injectProjectAnalyses();

const analysisList = ref<{ reload: () => Promise<void> } | null>(null);

// the rows of a failed reload stay
watch(revision, () => analysisList.value?.reload().catch(() => undefined));

const mounted = ref(false);

onMounted(() => {
    mounted.value = true;
});

type ListState = { busy: boolean, meta: { total?: number } };

// Only a completed load sets the total. A load that failed on the server is
// repeated by the browser, so both render it as still loading.
const isLoaded = (list: ListState) => typeof list.meta.total === 'number';
const isBusy = (list: ListState) => list.busy || (!mounted.value && !isLoaded(list));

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

const analysisQuery = computed<QueryBuildInput<Analysis, 3>>(() => ({
    filters: { projectId: props.entity.id },
    sorts: { updatedAt: 'DESC' },
}));

// Live updates change a row in place, so the page is sorted again.
const pickLatest = (data: Analysis[]) => [...data]
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
    .slice(0, LATEST_LIMIT);

const analysisColumns: TableColumn<Analysis>[] = [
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

const nodeQuery = computed<QueryBuildInput<ProjectNode, 3>>(() => ({
    filters: { projectId: props.entity.id },
    sorts: 'node.name',
}));

const nodeColumns: TableColumn<ProjectNode>[] = [
    {
        key: 'node',
        label: 'Node',
        headerClass: 'text-left',
        cellClass: 'text-left',
    },
    {
        key: 'type',
        label: 'Type',
        headerClass: 'text-left',
        cellClass: 'text-left',
    },
    {
        key: 'approvalStatus',
        label: 'Status',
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
</script>
<template>
    <div class="flex flex-col gap-5 lg:flex-row lg:items-start">
        <div class="flex min-w-0 flex-1 flex-col gap-5">
            <ProjectTiles :tiles="tiles" />

            <section>
                <div class="mb-2 flex flex-wrap items-baseline justify-between gap-x-3">
                    <h2 class="text-lg">
                        Latest analyses
                    </h2>
                    <VCLink
                        v-if="visible && counts.analyses"
                        :to="`/projects/${entity.id}/analyses`"
                        class="text-sm font-bold text-primary-600 hover:underline"
                    >
                        {{ counts.analyses === 1 ? 'Open analyses' : `All ${counts.analyses} analyses` }}
                        <span aria-hidden="true">→</span>
                    </VCLink>
                </div>
                <FAnalyses
                    ref="analysisList"
                    :query="analysisQuery"
                    :no-more="false"
                    @deleted="refresh"
                >
                    <template #body="list">
                        <ProjectAnalysisTable
                            :data="pickLatest(list.data)"
                            :columns="analysisColumns"
                            :busy="isBusy(list)"
                            :empty="isLoaded(list) ? 'No analyses yet' : 'The analyses are not available.'"
                            @deleted="list.deleted"
                            @updated="list.updated"
                        />
                    </template>
                </FAnalyses>
            </section>

            <section>
                <h2 class="mb-2 text-lg">
                    Nodes
                </h2>
                <FProjectNodes
                    :query="nodeQuery"
                    :source-id="entity.id"
                    :header="false"
                    :no-more="false"
                >
                    <template #body="list">
                        <ProjectNodeTable
                            :data="list.data"
                            :columns="nodeColumns"
                            :busy="isBusy(list)"
                            :empty="isLoaded(list) ? 'No nodes yet' : 'The nodes are not available.'"
                            @deleted="list.deleted"
                            @updated="list.updated"
                        />
                    </template>
                    <template #footer="list">
                        <APagination
                            v-if="list.total > NODES_PAGE_SIZE"
                            class="mt-2"
                            :busy="list.busy"
                            :meta="list.meta"
                            :load="list.load"
                        />
                    </template>
                </FProjectNodes>
            </section>
        </div>

        <ProjectDetails
            :entity="entity"
            class="w-full lg:w-72 lg:flex-none"
        />
    </div>
</template>
