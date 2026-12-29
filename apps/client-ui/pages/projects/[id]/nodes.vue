<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script setup lang="ts">
import { AEntityCollectionSort, APagination, composeFilters } from '@authup/client-web-components';
import { injectStore, storeToRefs } from '@authup/client-web-kit';
import { FProjectNodes } from '@privateaim/client-vue';
import type { Project, ProjectNode } from '@privateaim/core-kit';
import type { QueryBuildInput } from '@rapiq/core';
import { VCAlert, VCAlertClose } from '@vuecs/elements';
import {
    VCFilterChoice,
    VCFilterField,
    VCFilterLayout,
    VCFilterPanel,
    VCFilterSearch,
} from '@vuecs/filters';
import type { TableColumn } from '@vuecs/table';
import { withSortableColumns } from '@vuecs/table';
import {
    computed,
    ref,
    useTemplateRef,
    watch,
} from 'vue';
import { definePageMeta } from '#imports';
import ProjectNodeAddDialog from '../../../components/project/ProjectNodeAddDialog.vue';
import ProjectNodeTable from '../../../components/project/ProjectNodeTable.vue';
import { useCollectionView, useCollectionViewList } from '../../../composables/collection-view';
import { useListState } from '../../../composables/list-state';
import {
    PROJECT_NODE_STATUS_OPTIONS,
    PROJECT_NODE_TYPE_OPTIONS,
    buildProjectNodeFilters,
} from '../../../composables/project-node-filters';
import { injectProjectNodes } from '../../../composables/project-nodes';
import { LayoutKey, LayoutNavigationID } from '../../../config/layout';

definePageMeta({
    [LayoutKey.REQUIRED_LOGGED_IN]: true,
    [LayoutKey.NAVIGATION_ID]: LayoutNavigationID.DEFAULT,
});

const props = defineProps<{ entity: Project }>();

const SORT_KEYS = ['node', 'approvalStatus', 'updatedAt'];

const { realmId } = storeToRefs(injectStore());

const {
    add,
    counts,
    demandApproved,
    load: loadCounts,
    refresh,
    revision,
} = injectProjectNodes();

demandApproved();

const view = useCollectionView({
    filters: ['q', 'status', 'type'],
    sort: {
        allowed: SORT_KEYS,
        fallback: [{ key: 'node', direction: 'asc' }],
        // the server ignores an order that no single index serves
        multiple: false,
    },
});

const {
    filter, 
    pagination, 
    sort, 
} = view;
const { active, values } = filter;

const conditions = computed(() => buildProjectNodeFilters(values.value));

const query = computed<QueryBuildInput<ProjectNode, 3>>(() => ({
    filters: composeFilters({ projectId: props.entity.id }, conditions.value),
    sorts: Object.fromEntries(
        Object.entries(view.sorts.value).flatMap(([key, direction]) => {
            switch (key) {
                case 'node':
                    return [['node.name', direction]];
                case 'approvalStatus':
                    // many nodes share a status: without a second key a page may repeat rows
                    return [[key, direction], ['createdAt', 'ASC']];
                default:
                    return [[key, direction]];
            }
        }),
    ),
}));

const list = useTemplateRef('list');
const { loadOnSetup, reload } = useCollectionViewList(view, query, list);

watch(revision, () => reload());

const { isBusy, isLoaded } = useListState();

const emptyText = computed(() => (conditions.value.length > 0 ? 'No nodes match these filters' : 'No nodes yet'));

const columns = computed<TableColumn<ProjectNode>[]>(() => withSortableColumns([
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
        key: 'comment',
        label: 'Comment',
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
    // the row itself checks the permission
    ...(props.entity.realmId === realmId.value ? [{
        key: 'options',
        label: '',
        cellClass: 'text-right',
    }] : []),
], SORT_KEYS));

const adding = ref(false);

const removeProblem = ref<{ title: string, messages: string[] }>();

/** What the server refused, next to the table it is about. The open dialog tells its part itself. */
const problem = computed(() => {
    if (removeProblem.value) {
        return removeProblem.value;
    }

    if (!adding.value && !add.busy.value && add.messages.value.length > 0) {
        return { title: 'Not every node was added', messages: add.messages.value };
    }

    return undefined;
});

const dismissProblem = () => {
    if (removeProblem.value) {
        removeProblem.value = undefined;
    } else {
        add.reset();
    }
};

watch(adding, (value) => {
    if (value) {
        removeProblem.value = undefined;
    }
});

watch(add.busy, (value) => {
    if (!value) {
        void reload();
    }
});

const handleRemoveFailed = (error: Error, entity: ProjectNode) => {
    removeProblem.value = {
        title: `${entity.node?.name ?? 'The node'} was not removed`,
        messages: [error.message],
    };

    // the row may be outdated
    return Promise.all([reload(), loadCounts()]);
};

// By the user or by somebody else: a row can leave with the live event before
// its button has the answer, so the list tells, not the row.
const handleRemoved = () => {
    refresh();

    return loadCounts();
};
</script>
<template>
    <VCFilterLayout placement="right">
        <div class="flex flex-col gap-3">
            <div class="flex flex-wrap items-center justify-between gap-3">
                <p class="text-sm text-fg-muted">
                    <template v-if="counts.nodes && typeof counts.approved === 'number'">
                        {{ counts.approved }} of {{ counts.nodes }} {{ counts.nodes === 1 ? 'node' : 'nodes' }} approved the project.
                    </template>
                    Analyses run on approved nodes only.
                </p>
                <ProjectNodeAddDialog
                    v-model:open="adding"
                    :entity="entity"
                />
            </div>

            <VCAlert
                v-if="problem"
                color="error"
                variant="soft"
                size="sm"
            >
                <strong>{{ problem.title }}</strong>
                <ul>
                    <li
                        v-for="message in problem.messages"
                        :key="message"
                        class="break-words"
                    >
                        {{ message }}
                    </li>
                </ul>
                <template #actions>
                    <VCAlertClose @click="dismissProblem" />
                </template>
            </VCAlert>

            <FProjectNodes
                ref="list"
                :query="query"
                :source-id="entity.id"
                :load-on-setup="loadOnSetup"
                :no-more="false"
                @deleted="handleRemoved"
            >
                <template #header>
                    <AEntityCollectionSort
                        :view="view"
                        :columns="columns"
                    />
                </template>
                <template #body="page">
                    <ProjectNodeTable
                        v-model:sort="sort"
                        :data="page.data"
                        :columns="columns"
                        :busy="isBusy(page)"
                        :empty="isLoaded(page) ? emptyText : 'The nodes are not available.'"
                        @deleted="page.deleted"
                        @failed="handleRemoveFailed"
                        @updated="page.updated"
                    />
                </template>
                <template #footer="page">
                    <!-- the live total: a removal lowers it, not meta.total -->
                    <APagination
                        :busy="page.busy"
                        :total="page.total"
                        :state="pagination"
                        :clamp-page="true"
                    />
                </template>
            </FProjectNodes>
        </div>
        <template #filters>
            <VCFilterPanel
                :active="active"
                @reset="filter.reset"
            >
                <VCFilterSearch
                    :model-value="values.q"
                    placeholder="Search by name"
                    @update:model-value="filter.set({ q: $event })"
                />
                <VCFilterField label="Status">
                    <VCFilterChoice
                        v-bind="filter.bind('status')"
                        :options="PROJECT_NODE_STATUS_OPTIONS"
                        label="Status"
                        class="max-w-full flex-wrap"
                        :theme-variant="{ size: 'sm' }"
                    />
                </VCFilterField>
                <VCFilterField label="Type">
                    <VCFilterChoice
                        v-bind="filter.bind('type')"
                        :options="PROJECT_NODE_TYPE_OPTIONS"
                        label="Type"
                        class="max-w-full flex-wrap"
                        :theme-variant="{ size: 'sm' }"
                    />
                </VCFilterField>
            </VCFilterPanel>
        </template>
    </VCFilterLayout>
</template>
