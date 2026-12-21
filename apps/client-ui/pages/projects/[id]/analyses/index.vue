<!--
  - Copyright (c) 2021-2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import type { Project, ProjectNode } from '@privateaim/core-kit';
import { PermissionName, ProcessStatus } from '@privateaim/kit';
import { computed, useTemplateRef } from 'vue';
import type { PropType } from 'vue';
import {
    AEntityCollectionSort,
    APagination,
    buildFilterValueCondition,
    composeFilters,
} from '@authup/client-web-components';
import { FAnalyses } from '@privateaim/client-vue';
import { VCAlert } from '@vuecs/elements';
import {
    VCFilterField,
    VCFilterLayout,
    VCFilterPanel,
    VCFilterSearch,
    VCFilterSelect,
} from '@vuecs/filters';
import type { TableColumn } from '@vuecs/table';
import { definePageMeta } from '#imports';
import { defineNuxtComponent } from '#app';
import { useCollectionView, useCollectionViewList } from '../../../../composables/collection-view';
import { LayoutKey, LayoutNavigationID } from '../../../../config/layout';
import { buildEnumOptions, buildSearchCondition } from '../../../../utils';

// The list renders cards; these feed the sort bar only.
const SORT_COLUMNS: TableColumn[] = [
    {
        key: 'displayName', 
        label: 'Name', 
        sortable: true, 
    },
    {
        key: 'createdAt', 
        label: 'Created', 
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

export default defineNuxtComponent({
    components: {
        AEntityCollectionSort,
        APagination,
        FAnalyses,
        VCAlert,
        VCFilterField,
        VCFilterLayout,
        VCFilterPanel,
        VCFilterSearch,
        VCFilterSelect,
    },
    props: {
        entity: {
            type: Object as PropType<Project>,
            required: true,
        },
        visitorProjectNode: {
            type: Object as PropType<ProjectNode>,
            default: undefined,
        },
    },
    setup(props) {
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

        const view = useCollectionView({
            filters: ['q', 'in', 'build', 'execution'],
            sort: {
                allowed: SORT_COLUMNS.map((column) => column.key),
                fallback: [{ key: 'updatedAt', direction: 'desc' }],
                multiple: true,
            },
        });

        const query = computed(() => {
            const values = view.filter.values.value;

            return {
                filters: composeFilters({ projectId: props.entity.id }, [
                    buildSearchCondition(values.q, values.in, ['name', 'displayName']),
                    buildFilterValueCondition('buildStatus', values.build),
                    buildFilterValueCondition('executionStatus', values.execution),
                ]) as Record<string, any>,
                sorts: view.sorts.value,
            };
        });

        const list = useTemplateRef('list');
        const { loadOnSetup } = useCollectionViewList(view, query, list);

        return {
            filter: view.filter,
            filterActive: view.filter.active,
            list,
            loadOnSetup,
            pagination: view.pagination,
            query,
            searchFields: [
                { value: 'name', label: 'Name' },
                { value: 'displayName', label: 'Display name' },
            ],
            sortColumns: SORT_COLUMNS,
            statusOptions: buildEnumOptions(ProcessStatus),
            view,
            values: view.filter.values,
        };
    },
});
</script>
<template>
    <div>
        <div class="m-t-10">
            <template v-if="visitorProjectNode">
                <VCAlert
                    color="warning"
                    variant="soft"
                    size="sm"
                    class="mb-3"
                >
                    You are not permitted to view the analyses list.
                </VCAlert>
            </template>
            <template v-else>
                <VCFilterLayout placement="right">
                    <FAnalyses
                        ref="list"
                        :query="query"
                        :load-on-setup="loadOnSetup"
                    >
                        <template #header>
                            <AEntityCollectionSort
                                :view="view"
                                :columns="sortColumns"
                            />
                        </template>
                        <template #footer="props">
                            <!-- the live total: a deletion lowers it, not meta.total -->
                            <APagination
                                :busy="props.busy"
                                :total="props.total"
                                :state="pagination"
                                :clamp-page="true"
                            />
                        </template>
                    </FAnalyses>
                    <template #filters>
                        <VCFilterPanel
                            :active="filterActive"
                            @reset="filter.reset"
                        >
                            <VCFilterSearch
                                :model-value="values.q"
                                :field="values.in"
                                :fields="searchFields"
                                @update:model-value="filter.set({ q: $event })"
                                @update:field="filter.set({ in: $event })"
                            />
                            <VCFilterField label="Build status">
                                <VCFilterSelect
                                    v-bind="filter.bind('build')"
                                    :options="statusOptions"
                                    label="Build status"
                                />
                            </VCFilterField>
                            <VCFilterField label="Execution status">
                                <VCFilterSelect
                                    v-bind="filter.bind('execution')"
                                    :options="statusOptions"
                                    label="Execution status"
                                />
                            </VCFilterField>
                        </VCFilterPanel>
                    </template>
                </VCFilterLayout>
            </template>
        </div>
    </div>
</template>
