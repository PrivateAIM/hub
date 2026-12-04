<!--
  - Copyright (c) 2021-2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import { computed } from 'vue';
import { injectStore, storeToRefs, usePermissionCheck } from '@authup/client-web-kit';
import type { Project } from '@privateaim/core-kit';
import {
    FDisplayName,
    FEntityDelete,
    FPagination,
    FProjectNodeStack,
    FProjects,
    FSearch,
    FTitle,
} from '@privateaim/client-vue';
import { PermissionName } from '@privateaim/kit';
import type { QueryBuildInput } from '@rapiq/core';
import { VCButton } from '@vuecs/button';
import { VCIcon } from '@vuecs/icon';
import { VCLink } from '@vuecs/link';
import type { TableColumn } from '@vuecs/table';
import { VCTimeago } from '@vuecs/timeago';
import { LayoutKey, LayoutNavigationID } from '~/config/layout';
import { defineNuxtComponent, definePageMeta } from '#imports';

export default defineNuxtComponent({
    components: {
        FDisplayName,
        FEntityDelete,
        FProjectNodeStack,
        FProjects,
        ListPagination: FPagination,
        ListSearch: FSearch,
        ListTitle: FTitle,
        VCButton,
        VCIcon,
        VCLink,
        VCTimeago,
    },
    setup() {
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

        const query = computed<QueryBuildInput<Project, 3>>(() => ({
            filters: { realmId: realmId.value },
            sorts: { updatedAt: 'DESC' },
        }));

        const columns: TableColumn<Project>[] = [
            {
                key: 'name',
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
                headerClass: 'text-right',
                cellClass: 'text-right',
            },
            {
                key: 'options',
                label: '',
                cellClass: 'text-right',
            },
        ];

        return {
            VCLink,
            canDelete,
            columns,
            query,
        };
    },
});
</script>
<template>
    <FProjects :query="query">
        <template #header="props">
            <ListTitle />
            <ListSearch
                :load="props.load"
                :meta="props.meta"
            />
        </template>
        <template #footer="props">
            <ListPagination
                :load="props.load"
                :meta="props.meta"
            />
        </template>
        <template #body="props">
            <VCTable
                :data="props.data"
                :columns="columns"
                :busy="props.busy"
            >
                <template #cell-name="{ row }">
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
                    <FProjectNodeStack :entity="row" />
                </template>
                <template #cell-analyses="{ row }">
                    <span class="font-mono tabular-nums">{{ row.analyses }}</span>
                </template>
                <template #cell-updatedAt="{ row }">
                    <span class="text-sm text-fg-muted">
                        <VCTimeago :datetime="row.updatedAt" />
                    </span>
                </template>
                <template #cell-options="{ row }">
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
                            :with-text="false"
                            :entity-id="row.id"
                            :entity-type="'project'"
                            :disabled="row.analyses > 0"
                            size="sm"
                            @deleted="props.deleted"
                        />
                    </div>
                </template>
                <VCTableLoading />
            </VCTable>
        </template>
    </FProjects>
</template>
