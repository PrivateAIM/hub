<!--
  - Copyright (c) 2021-2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import { 
    AEntityCollectionSort,
    APagination, 
    ARealm, 
    composeFilters,
} from '@authup/client-web-components';
import {
    injectStore,
    storeToRefs,
    usePermissionCheck,
} from '@authup/client-web-kit';
import { PermissionName } from '@privateaim/kit';
import type { ProjectNode } from '@privateaim/core-kit';
import {
    DomainSubType,
    DomainType,
    NodeType,
    ProjectNodeApprovalStatus,
} from '@privateaim/core-kit';
import type { ICondition } from '@rapiq/core';
import { and, eq } from '@rapiq/core';
import {
    computed,
    ref,
    shallowRef,
    watch,
} from 'vue';
import {
    FDisplayName,
    FNodeAvatar,
    FProjectNodeInActions,
    FProjectNodes,
    injectCoreHTTPClient,
    toProjectNodeApprovalState,
} from '@privateaim/client-vue';
import {
    VCFilterField,
    VCFilterLayout,
    VCFilterPanel,
    VCFilterSelect,
} from '@vuecs/filters';
import type { TableColumn } from '@vuecs/table';
import { withSortableColumns } from '@vuecs/table';
import { VCLink } from '@vuecs/link';
import { VCTimeago } from '@vuecs/timeago';
import { defineNuxtComponent } from '#app';
import { definePageMeta, useToast } from '#imports';
import ProjectNodeCommentDialog from '../../../components/entities/project-node/ProjectNodeCommentDialog.vue';
import ProjectStatsCards from '../../../components/entities/project/ProjectStatsCards.vue';
import type { ProjectStatsCard } from '../../../components/entities/project/types';
import { useApprovalRequests } from '../../../composables/approval-requests';
import { useApprovalFilter, useCollectionView, useCollectionViewList } from '../../../composables/collection/view';
import type { EntityCountQuery } from '../../../composables/entity-counts';
import { LayoutKey, LayoutNavigationID } from '../../../config/layout';

// Only keys the project-node endpoint allows (and indexes) are sortable; the
// project and node are relations.
const SORT_KEYS = ['createdAt', 'updatedAt'];

export default defineNuxtComponent({
    components: {
        AEntityCollectionSort,
        APagination,
        ARealm,
        FDisplayName,
        FNodeAvatar,
        FProjectNodeInActions,
        FProjectNodes,
        ProjectNodeCommentDialog,
        ProjectStatsCards,
        VCFilterField,
        VCFilterLayout,
        VCFilterPanel,
        VCFilterSelect,
        VCLink,
        VCTimeago,
    },
    setup() {
        definePageMeta({
            [LayoutKey.REQUIRED_LOGGED_IN]: true,
            [LayoutKey.NAVIGATION_ID]: LayoutNavigationID.DEFAULT,
            [LayoutKey.REQUIRED_PERMISSIONS]: [
                PermissionName.PROJECT_APPROVE,
            ],
        });

        const store = injectStore();
        const { realmId } = storeToRefs(store);

        const canManage = usePermissionCheck({ name: PermissionName.PROJECT_APPROVE });

        const view = useCollectionView({
            filters: ['status'],
            sort: {
                allowed: SORT_KEYS,
                fallback: [{ key: 'updatedAt', direction: 'desc' }],
                multiple: true,
            },
        });

        const approval = useApprovalFilter(view.filter, 'status');

        const query = computed(() => ({
            filters: composeFilters(undefined, [approval.condition.value]) as Record<string, any> | undefined,
            sorts: view.sorts.value,
        }));

        const listNode = ref<null | typeof FProjectNodes>(null);

        const { loadOnSetup, reload } = useCollectionViewList(view, query, listNode);

        const toast = useToast();

        const api = injectCoreHTTPClient();

        const count = (filters: ICondition) : EntityCountQuery => (page) => api.projectNode.getMany({
            fields: ['id'],
            filters,
            ...page,
        });

        // the rows of the list, in total and by decision
        const requests = useApprovalRequests({
            type: DomainType.PROJECT_NODE,
            inType: DomainSubType.PROJECT_NODE_IN,
            queries: (nodeRealmId) => {
                const ofRealm = eq('nodeRealmId', nodeRealmId);
                const countStatus = (status: ProjectNodeApprovalStatus | null) => count(and(ofRealm, eq('approvalStatus', status)));

                return {
                    total: count(ofRealm),
                    approved: countStatus(ProjectNodeApprovalStatus.APPROVED),
                    rejected: countStatus(ProjectNodeApprovalStatus.REJECTED),
                    pending: countStatus(null),
                };
            },
            realmId: () => realmId.value,
            enabled: canManage,
            onError: () => {
                toast.show({ variant: 'warning', body: 'The numbers of the incoming projects could not be loaded.' });
            },
        });

        const statsCards = computed<ProjectStatsCard[]>(() => [
            {
                key: '',
                label: 'Total',
                value: requests.counts.value.total,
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
            {
                key: 'pending',
                label: 'Pending',
                value: requests.counts.value.pending,
                tone: 'warning',
            },
        ]);

        watch(requests.revision, () => reload());

        // a decision moves the request to another status
        const handleUpdated = (entity: ProjectNode) => Promise.all([reload(), requests.settle(entity)]);

        const commented = shallowRef<ProjectNode | null>(null);
        const commentOpen = ref(false);
        const handleComment = (entity: ProjectNode) => {
            commented.value = { ...entity };
            commentOpen.value = true;
        };

        const handleFailed = () => {
            // todo: handle error
        };

        const columns: TableColumn<ProjectNode>[] = withSortableColumns([
            {
                key: 'project',
                label: 'Project',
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
                key: 'createdAt',
                label: 'Received',
                initialSortDirection: 'desc',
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
                key: 'decision',
                label: 'Decision',
                headerClass: 'text-right',
                cellClass: 'text-right',
            },
        ], SORT_KEYS);

        return {
            NodeType,
            columns,
            toProjectNodeApprovalState,
            realmId,
            filterActive: view.filter.active,
            filterReset: view.filter.reset,
            status: approval.value,
            statusOptions: approval.options,
            sort: view.sort,
            pagination: view.pagination,
            view,
            loadOnSetup,
            query,
            commentOpen,
            commented,
            handleComment,
            handleFailed,
            handleUpdated,
            listNode,
            statsCards,
        };
    },
});
</script>
<template>
    <VCFilterLayout placement="right">
        <!-- the gap between the parts of a list page -->
        <div class="flex flex-col gap-[1.7rem]">
            <ProjectStatsCards
                :cards="statsCards"
                :selected="status"
                @select="status = $event"
            />

            <FProjectNodes
                ref="listNode"
                :direction="'in'"
                :target="'project'"
                :realm-id="realmId"
                :include-project="true"
                :include-node="true"
                :query="query"
                :load-on-setup="loadOnSetup"
                :no-more="{ content: 'No pending requests' }"
            >
                <template #header>
                    <AEntityCollectionSort
                        :view="view"
                        :columns="columns"
                    />
                </template>
                <template #footer="props">
                    <APagination
                        :busy="props.busy"
                        :meta="props.meta"
                        :state="pagination"
                        :clamp-page="true"
                    />
                </template>
                <template #body="props">
                    <!-- VCTable renders its rows without a key, so a re-ordered
                         page reuses each row's cells: stateful cells are keyed. -->
                    <VCTable
                        v-model:sort="sort"
                        :data="props.data"
                        :columns="columns"
                        :busy="props.busy"
                        must-sort
                        multi-sort
                    >
                        <template #cell-project="{ row }">
                            <div class="flex min-w-0 flex-col">
                                <div class="flex min-w-0 items-baseline gap-2.5">
                                    <VCLink
                                        :to="'/projects/' + row.projectId"
                                        class="truncate font-bold"
                                    >
                                        <FDisplayName
                                            :name="row.project?.name ?? row.projectId"
                                            :display-name="row.project?.displayName"
                                        />
                                    </VCLink>
                                    <span class="whitespace-nowrap text-xs text-fg-muted">
                                        from
                                        <ARealm
                                            :key="row.projectRealmId"
                                            :query-filters="{ id: row.projectRealmId }"
                                        >
                                            <template #default="scope">
                                                <span class="font-mono">{{ scope?.data?.name ?? row.projectRealmId }}</span>
                                            </template>
                                        </ARealm>
                                    </span>
                                </div>
                                <span
                                    v-if="toProjectNodeApprovalState(row.approvalStatus) === 'rejected' && row.comment"
                                    class="mt-0.5 truncate text-xs text-fg-muted"
                                >“{{ row.comment }}”</span>
                            </div>
                        </template>
                        <template #cell-node="{ row }">
                            <div class="flex min-w-0 items-center gap-2">
                                <FNodeAvatar
                                    :name="row.node?.name ?? row.nodeId"
                                    :status="toProjectNodeApprovalState(row.approvalStatus)"
                                />
                                <span class="truncate font-mono text-xs">{{ row.node?.name ?? row.nodeId }}</span>
                                <span
                                    v-if="row.node?.type === NodeType.AGGREGATOR"
                                    class="rounded border border-current px-1 text-[0.58rem] font-bold tracking-wider text-fg-muted"
                                >AGG</span>
                            </div>
                        </template>
                        <template #cell-createdAt="{ row }">
                            <span class="whitespace-nowrap text-sm text-fg-muted">
                                <VCTimeago :datetime="row.createdAt" />
                            </span>
                        </template>
                        <template #cell-updatedAt="{ row }">
                            <span class="whitespace-nowrap text-sm text-fg-muted">
                                <VCTimeago :datetime="row.updatedAt" />
                            </span>
                        </template>
                        <template #cell-decision="{ row }">
                            <FProjectNodeInActions
                                :key="row.id"
                                :entity="row"
                                :busy="props.busy"
                                @comment="handleComment(row)"
                                @updated="handleUpdated"
                                @failed="handleFailed"
                            />
                        </template>
                        <VCTableLoading />
                    </VCTable>
                </template>
            </FProjectNodes>
            <ProjectNodeCommentDialog
                v-model:open="commentOpen"
                :entity="commented"
                @updated="handleUpdated"
                @failed="handleFailed"
            />
        </div>
        <template #filters>
            <VCFilterPanel
                :active="filterActive"
                @reset="filterReset"
            >
                <VCFilterField label="Status">
                    <VCFilterSelect
                        v-model="status"
                        :options="statusOptions"
                        label="Status"
                    />
                </VCFilterField>
            </VCFilterPanel>
        </template>
    </VCFilterLayout>
</template>
