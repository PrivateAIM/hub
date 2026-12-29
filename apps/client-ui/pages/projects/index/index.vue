<!--
  - Copyright (c) 2021-2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script setup lang="ts">
import { computed } from 'vue';
import { AEntityCollectionView, AEntityTable, composeFilters } from '@authup/client-web-components';
import { injectStore, storeToRefs, usePermissionCheck } from '@authup/client-web-kit';
import type { Project } from '@privateaim/core-kit';
import {
    FDisplayName,
    FEntityDelete,
    FProjectNodeStack,
    FProjects,
    buildProjectApprovalCondition,
} from '@privateaim/client-vue';
import { PermissionName } from '@privateaim/kit';
import { VCButton } from '@vuecs/button';
import { VCFilterField, VCFilterSearch, VCFilterSelect } from '@vuecs/filters';
import { VCIcon } from '@vuecs/icon';
import { VCLink } from '@vuecs/link';
import type { TableColumn } from '@vuecs/table';
import { withSortableColumns } from '@vuecs/table';
import { VCTimeago } from '@vuecs/timeago';
import CollectionReload from '../../../components/collection/CollectionReload.vue';
import ProjectStatsCards from '../../../components/project/ProjectStatsCards.vue';
import type { ProjectStatsCard } from '../../../components/project/types';
import { useCollectionView } from '../../../composables/collection-view';
import { PROJECT_APPROVAL_OPTIONS, useProjectApprovals } from '../../../composables/project-approvals';
import { LayoutKey, LayoutNavigationID } from '../../../config/layout';
import { buildSearchCondition } from '../../../utils';
import { definePageMeta, useToast } from '#imports';

// Only keys the project endpoint allows (and indexes) are sortable: nodes
// and analyses are not.
const SORT_KEYS = ['displayName', 'updatedAt'];

definePageMeta({
    [LayoutKey.REQUIRED_LOGGED_IN]: true,
    [LayoutKey.NAVIGATION_ID]: LayoutNavigationID.DEFAULT,
    [LayoutKey.REQUIRED_PERMISSIONS]: [
        PermissionName.PROJECT_CREATE,
        PermissionName.PROJECT_DELETE,
        PermissionName.PROJECT_UPDATE,

        PermissionName.ANALYSIS_READ,

        PermissionName.ANALYSIS_CREATE,
        PermissionName.ANALYSIS_UPDATE,
        PermissionName.ANALYSIS_DELETE,

        PermissionName.ANALYSIS_RESULT_READ,

        PermissionName.ANALYSIS_EXECUTION_START,
        PermissionName.ANALYSIS_EXECUTION_STOP,
    ],
});

const store = injectStore();
const { realmId } = storeToRefs(store);

const canDelete = usePermissionCheck({ name: PermissionName.PROJECT_DELETE });

const view = useCollectionView({
    filters: ['q', 'in', 'status'],
    sort: {
        allowed: SORT_KEYS,
        fallback: [{ key: 'updatedAt', direction: 'desc' }],
        multiple: true,
    },
});

const { set, values } = view.filter;

// a value the panel does not offer is ignored
const state = computed(() => PROJECT_APPROVAL_OPTIONS.find((option) => option.value === values.value.status)?.value);

const query = computed(() => ({
    filters: composeFilters({ realmId: realmId.value ?? null }, [
        buildSearchCondition(values.value.q, values.value.in, ['name', 'displayName']),
        state.value && buildProjectApprovalCondition(state.value),
    ]),
    sorts: view.sorts.value,
}));

const toast = useToast();

const approvals = useProjectApprovals({
    realmId: () => realmId.value,
    onError: () => {
        toast.show({ variant: 'warning', body: 'The numbers of the projects could not be loaded.' });
    },
});

const CARD_TOTAL = 'total';

const statsCards = computed<ProjectStatsCard[]>(() => [
    {
        key: CARD_TOTAL,
        label: 'Total',
        value: approvals.counts.value.total,
    },
    ...PROJECT_APPROVAL_OPTIONS.map(({
        value, 
        label, 
        tone, 
    }) => ({
        key: value,
        label,
        value: approvals.counts.value[value],
        tone,
    })),
]);

const selectCard = (key: string) => set({ status: key === CARD_TOTAL ? '' : key });

const columns: TableColumn<Project>[] = withSortableColumns([
    {
        key: 'displayName',
        label: 'Name',
        headerClass: 'text-left',
        cellClass: 'text-left',
    },
    {
        key: 'nodes',
        label: 'Nodes',
        headerClass: 'text-left',
        cellClass: 'text-left',
    },
    {
        key: 'analyses',
        label: 'Analyses',
        headerClass: 'text-right',
        cellClass: 'text-right',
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
    <!-- VCTable renders its rows without a key, so a re-ordered page reuses
         each row's cells: stateful cells are keyed. -->
    <AEntityCollectionView
        :view="view"
        :component="FProjects"
        :query="query"
        @deleted="approvals.load()"
    >
        <template #header="list">
            <CollectionReload
                :view="view"
                :list="list"
                :revision="approvals.revision.value"
                :disabled="!state"
            />
            <ProjectStatsCards
                class="mb-3"
                :cards="statsCards"
                :selected="state ?? CARD_TOTAL"
                @select="selectCard"
            />
        </template>
        <template #body="page">
            <AEntityTable
                :view="view"
                :page="page"
                :columns="columns"
            >
                <template #cell-displayName="{ row }">
                    <VCLink
                        :to="'/projects/' + row.id"
                        class="flex min-w-0 items-baseline gap-2.5"
                    >
                        <span class="truncate font-bold">
                            <FDisplayName
                                :name="row.name"
                                :display-name="row.displayName"
                            />
                        </span>
                        <span class="truncate font-mono text-xs text-fg-muted">{{ row.name }}</span>
                    </VCLink>
                </template>
                <template #cell-nodes="{ row }">
                    <FProjectNodeStack
                        :key="row.id"
                        :entity="row"
                    />
                </template>
                <template #cell-analyses="{ row }">
                    <span class="font-mono tabular-nums">{{ row.analyses }}</span>
                </template>
                <template #cell-updatedAt="{ row }">
                    <span class="text-sm text-fg-muted">
                        <VCTimeago :datetime="row.updatedAt" />
                    </span>
                </template>
                <template #cell-options="{ row, deleted }">
                    <div class="flex items-center justify-end gap-1">
                        <VCButton
                            :as="VCLink"
                            :to="'/projects/' + row.id"
                            size="xs"
                            color="neutral"
                            aria-label="Open project"
                        >
                            <VCIcon name="fa6-solid:bars" />
                        </VCButton>
                        <FEntityDelete
                            v-if="canDelete"
                            :key="row.id"
                            :with-text="false"
                            :entity-id="row.id"
                            :entity-type="'project'"
                            :disabled="row.analyses > 0"
                            size="sm"
                            @deleted="deleted"
                        />
                    </div>
                </template>
            </AEntityTable>
        </template>
        <template #filters>
            <VCFilterSearch
                :model-value="values.q"
                :field="values.in"
                :fields="searchFields"
                @update:model-value="set({ q: $event })"
                @update:field="set({ in: $event })"
            />
            <VCFilterField label="Status">
                <VCFilterSelect
                    :model-value="state ?? ''"
                    :options="PROJECT_APPROVAL_OPTIONS"
                    label="Status"
                    @update:model-value="set({ status: $event })"
                />
            </VCFilterField>
        </template>
    </AEntityCollectionView>
</template>
