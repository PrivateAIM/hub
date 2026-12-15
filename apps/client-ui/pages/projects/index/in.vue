<!--
  - Copyright (c) 2021-2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import { APagination, ARealm, useEntityDataView } from '@authup/client-web-components';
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
import { computed, ref } from 'vue';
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
import { definePageMeta } from '#imports';
import SortBar from '../../../components/data-view/SortBar.vue';
import { useDataViewList } from '../../../composables/data-view';
import { LayoutKey, LayoutNavigationID } from '../../../config/layout';
import { buildEnumOptions } from '../../../utils';

// Only keys the project-node endpoint allows (and indexes) are sortable; the
// project and node are relations.
const SORT_KEYS = ['createdAt', 'updatedAt'];

const STATUS_PENDING = 'pending';
const STATUS_ANY = 'any';

export default defineNuxtComponent({
    components: {
        SortBar,
        APagination,
        ARealm,
        FDisplayName,
        FNodeAvatar,
        FProjectNodeInActions,
        FProjectNodes,
        VCFilterField,
        VCFilterLayout,
        VCFilterPanel,
        VCFilterSelect,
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

        const view = useEntityDataView({
            filters: ['status'],
            sort: {
                allowed: SORT_KEYS,
                fallback: [{ key: 'updatedAt', direction: 'desc' }],
                multiple: true,
            },
        });

        const statusOptions = [
            { value: STATUS_PENDING, label: 'Pending' },
            ...buildEnumOptions(ProjectNodeApprovalStatus),
        ];

        // The page opens on what needs a decision: "pending" is the absent
        // value in the URL (an unknown one reads the same), and the select's
        // empty "any" is spelled out.
        const status = computed<string>({
            get: () => {
                const { status: value } = view.filter.values.value;

                if (value === STATUS_ANY) {
                    return '';
                }

                return statusOptions.find((el) => el.value === value)?.value ?? STATUS_PENDING;
            },
            set: (value) => {
                void view.filter.set({ status: value === STATUS_PENDING ? '' : value || STATUS_ANY });
            },
        });

        const query = computed<QueryBuildInput<ProjectNode, 3>>(() => ({
            ...(status.value ? {
                filters: {
                    // an undecided assignment has no approval status
                    approvalStatus: status.value === STATUS_PENDING ?
                        null :
                        status.value as ProjectNodeApprovalStatus,
                },
            } : {}),
            sorts: view.sorts.value,
        }));

        const listNode = ref<null | typeof FProjectNodes>(null);

        // before the await below: it registers hooks and a watcher
        const loadOnSetup = useDataViewList(view, query, listNode);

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
            nodeId,
            filterActive: view.filter.active,
            filterReset: view.filter.reset,
            status,
            statusOptions,
            sort: view.sort,
            pagination: view.pagination,
            loadOnSetup,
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
    <VCFilterLayout placement="right">
        <FProjectNodes
            ref="listNode"
            :direction="'in'"
            :target="'project'"
            :realm-id="realmId"
            :source-id="nodeId ?? undefined"
            :include-project="true"
            :include-node="true"
            :query="query"
            :load-on-setup="loadOnSetup"
        >
            <template #header>
                <SortBar
                    v-model:sort="sort"
                    :columns="columns"
                />
            </template>
            <template #footer="props">
                <APagination
                    :busy="props.busy"
                    :meta="props.meta"
                    :state="pagination"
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
                            @updated="handleUpdated"
                            @failed="handleFailed"
                        />
                    </template>
                    <VCTableLoading />
                </VCTable>
            </template>
        </FProjectNodes>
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
