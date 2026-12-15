<!--
  - Copyright (c) 2021-2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import { injectStore, storeToRefs, usePermissionCheck } from '@authup/client-web-kit';
import {
    APagination,
    buildFilterValueCondition,
    composeFilters,
    useEntityDataView,
} from '@authup/client-web-components';
import { PermissionName, ProcessStatus } from '@privateaim/kit';
import type { AnalysisNode, Project, ProjectNode } from '@privateaim/core-kit';
import { AnalysisNodeApprovalStatus } from '@privateaim/core-kit';
import { eq } from '@rapiq/core';
import {
    VCFilterField,
    VCFilterLayout,
    VCFilterPanel,
    VCFilterSelect,
} from '@vuecs/filters';
import type { TableColumn } from '@vuecs/table';
import {
    type PropType,
    computed,
    defineComponent,
    useTemplateRef,
} from 'vue';
import { FAnalysisNodeInCard, FAnalysisNodes } from '@privateaim/client-vue';
import { definePageMeta } from '#imports';
import SortBar from '../../../../components/data-view/SortBar.vue';
import { useDataViewList } from '../../../../composables/data-view';
import { LayoutKey, LayoutNavigationID } from '../../../../config/layout';
import { buildEnumOptions } from '../../../../utils';

// The list renders cards; these feed the sort bar only.
const SORT_COLUMNS: TableColumn[] = [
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

// an undecided assignment has no approval status
const APPROVAL_PENDING = 'pending';

export default defineComponent({
    components: {
        SortBar,
        APagination,
        FAnalysisNodeInCard,
        FAnalysisNodes,
        VCFilterField,
        VCFilterLayout,
        VCFilterPanel,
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
                PermissionName.ANALYSIS_APPROVE,
            ],
        });

        const store = injectStore();
        const { realmId } = storeToRefs(store);

        const canManage = usePermissionCheck({ name: PermissionName.ANALYSIS_APPROVE });

        const view = useEntityDataView({
            filters: ['approval', 'execution'],
            sort: {
                allowed: SORT_COLUMNS.map((column) => column.key),
                fallback: [{ key: 'updatedAt', direction: 'desc' }],
                multiple: true,
            },
        });

        const query = computed(() => {
            const { approval, execution } = view.filter.values.value;

            return {
                relations: {
                    node: true,
                    analysis: true,
                },
                filters: composeFilters({ analysis: { projectId: props.entity.id } }, [
                    approval === APPROVAL_PENDING ?
                        eq('approvalStatus', null) :
                        buildFilterValueCondition('approvalStatus', approval),
                    buildFilterValueCondition('executionStatus', execution),
                ]) as Record<string, any>,
                sorts: view.sorts.value,
            };
        });

        const listNode = useTemplateRef<typeof FAnalysisNodes>('listNode');
        const loadOnSetup = useDataViewList(view, query, listNode);

        const handleUpdated = (item: AnalysisNode) => {
            if (listNode.value) {
                listNode.value.handleUpdated(item);
            }
        };

        return {
            approvalOptions: [
                { value: APPROVAL_PENDING, label: 'Pending' },
                ...buildEnumOptions(AnalysisNodeApprovalStatus),
            ],
            canManage,
            filter: view.filter,
            filterActive: view.filter.active,
            handleUpdated,
            listNode,
            loadOnSetup,
            pagination: view.pagination,
            query,
            realmId,
            sort: view.sort,
            sortColumns: SORT_COLUMNS,
            statusOptions: buildEnumOptions(ProcessStatus),
        };
    },
});
</script>
<template>
    <div>
        <div class="m-t-10">
            <VCFilterLayout placement="right">
                <FAnalysisNodes
                    ref="listNode"
                    :target="'analysis'"
                    :realm-id="realmId"
                    :direction="'in'"
                    :query="query"
                    :load-on-setup="loadOnSetup"
                >
                    <template #header>
                        <SortBar
                            v-model:sort="sort"
                            :columns="sortColumns"
                        />
                    </template>
                    <template #footer="props">
                        <APagination
                            :busy="props.busy"
                            :meta="props.meta"
                            :state="pagination"
                        />
                    </template>
                    <template #item="props">
                        <FAnalysisNodeInCard
                            :key="props.data.id"
                            :entity="props.data"
                            @updated="props.updated"
                        />
                    </template>
                </FAnalysisNodes>
                <template #filters>
                    <VCFilterPanel
                        :active="filterActive"
                        @reset="filter.reset"
                    >
                        <VCFilterField label="Approval">
                            <VCFilterSelect
                                v-bind="filter.bind('approval')"
                                :options="approvalOptions"
                                label="Approval"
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
        </div>
    </div>
</template>
