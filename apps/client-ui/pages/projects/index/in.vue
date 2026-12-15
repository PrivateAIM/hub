<!--
  - Copyright (c) 2021-2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import {
    ARealm,
} from '@authup/client-web-components';
import {
    injectStore,
    storeToRefs,
    usePermissionCheck,
} from '@authup/client-web-kit';
import { PermissionName } from '@privateaim/kit';
import type { ProjectNode } from '@privateaim/core-kit';
import { NodeType, ProjectNodeApprovalStatus } from '@privateaim/core-kit';
import type { QueryBuildInput } from '@rapiq/core';
import type { Ref } from 'vue';
import { computed, ref, watch } from 'vue';
import {
    FDisplayName,
    FNodeAvatar,
    FPagination,
    FProjectNodeInActions,
    FProjectNodes,
    FTitle,
    injectCoreHTTPClient,
    toProjectNodeApprovalState,
    toQuerySorts,
} from '@privateaim/client-vue';
import type { TableColumn, TableSortState } from '@vuecs/table';
import { VCLink } from '@vuecs/link';
import { VCTimeago } from '@vuecs/timeago';
import { defineNuxtComponent } from '#app';
import { definePageMeta } from '#imports';
import { LayoutKey, LayoutNavigationID } from '../../../config/layout';

export default defineNuxtComponent({
    components: {
        ARealm,
        FDisplayName,
        FNodeAvatar,
        FPagination,
        FProjectNodeInActions,
        FProjectNodes,
        FTitle,
        VCLink,
        VCTimeago,
    },
    async setup() {
        definePageMeta({
            [LayoutKey.REQUIRED_LOGGED_IN]: true,
            [LayoutKey.NAVIGATION_ID]: LayoutNavigationID.DEFAULT,
            [LayoutKey.REQUIRED_PERMISSIONS]: [
                PermissionName.PROJECT_APPROVE,
            ],
        });

        const api = injectCoreHTTPClient();
        const store = injectStore();
        const { realmId } = storeToRefs(store);

        const canManage = usePermissionCheck({ name: PermissionName.PROJECT_APPROVE });

        const nodeId : Ref<string | null> = ref(null);

        const segment : Ref<string> = ref('pending');
        const segments = [
            { value: 'pending', label: 'Pending' },
            { value: 'approved', label: 'Approved' },
            { value: 'rejected', label: 'Rejected' },
        ];

        // Only keys the project-node endpoint allows (and indexes) are
        // sortable: createdAt and updatedAt; the project and node are
        // relations. Newest change first, as on the outgoing list.
        const sort : Ref<TableSortState> = ref([{ key: 'updatedAt', direction: 'desc' }]);

        const query = computed<QueryBuildInput<ProjectNode, 3>>(() => ({
            filters: {
                approvalStatus: segment.value === 'pending' ?
                    null :
                    segment.value as ProjectNodeApprovalStatus,
            },
            sorts: toQuerySorts(sort.value),
        }));

        const listNode = ref<null | typeof FProjectNodes>(null);

        // Registered before the await below — vue/no-watch-after-await.
        // flush: 'post' — the list re-reads its `query` prop inside load();
        // with the default pre-render flush the new segment filter has not
        // been pushed into the child yet (stale-filter reload).
        watch([segment, sort], () => {
            if (listNode.value) {
                listNode.value.reload({ pagination: { offset: 0 } });
            }
        }, { flush: 'post' });

        try {
            const response = await api.node.getMany({ filters: { realmId: realmId.value } });

            const node = response.data.pop();

            if (node) {
                nodeId.value = node.id;
            }
        } catch {
            // do nothing :)
        }

        const handleUpdated = (item: ProjectNode) => {
            if (listNode.value) {
                listNode.value.handleUpdated(item);
            }
        };

        const handleFailed = () => {
            // todo: handle error
        };

        const columns: TableColumn<ProjectNode>[] = [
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
                sortable: true,
                initialSortDirection: 'desc',
                headerClass: 'text-right',
                cellClass: 'text-right',
            },
            {
                key: 'updatedAt',
                label: 'Updated',
                sortable: true,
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
        ];

        return {
            NodeType,
            columns,
            toProjectNodeApprovalState,
            realmId,
            nodeId,
            segment,
            segments,
            sort,
            query,
            handleFailed,
            handleUpdated,
            canManage,
            listNode,
        };
    },
});
</script>
<template>
    <div>
        <FProjectNodes
            ref="listNode"
            :direction="'in'"
            :target="'project'"
            :realm-id="realmId"
            :source-id="nodeId ?? undefined"
            :include-project="true"
            :include-node="true"
            :query="query"
        >
            <template #header>
                <FTitle />
                <div class="mb-3 mt-1">
                    <VCFormRadioGroup
                        v-model="segment"
                        segmented
                        aria-label="Approval status"
                        :theme-variant="{ size: 'sm' }"
                        :options="segments"
                    />
                </div>
            </template>
            <template #footer="props">
                <FPagination
                    :load="props.load"
                    :meta="props.meta"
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
                            @updated="handleUpdated"
                            @failed="handleFailed"
                        />
                    </template>
                    <VCTableLoading />
                </VCTable>
            </template>
        </FProjectNodes>
    </div>
</template>
