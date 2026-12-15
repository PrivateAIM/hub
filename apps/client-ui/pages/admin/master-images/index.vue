<!--
  - Copyright (c) 2022-2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->

<script lang="ts">
import { AEntityDataView, composeFilters } from '@authup/client-web-components';
import {
    FMasterImageCommand,
    FMasterImageStatusSummary,
    FMasterImages,
    FProcessStatus,
    MASTER_IMAGE_SEARCH_FIELDS,
    MasterImageStatusFilter,
    buildMasterImageStatusFilters,
    resolveTextColorClass,
} from '@privateaim/client-vue';
import type { MasterImage } from '@privateaim/core-kit';
import { PermissionName, humanFileSize } from '@privateaim/kit';
import { VCButton } from '@vuecs/button';
import { VCFilterField, VCFilterSearch } from '@vuecs/filters';
import { VCIcon } from '@vuecs/icon';
import { VCLink } from '@vuecs/link';
import { VCBreadcrumb } from '@vuecs/navigation';
import type { TableColumn } from '@vuecs/table';
import { withSortableColumns } from '@vuecs/table';
import { VCTimeago } from '@vuecs/timeago';
import { computed, defineComponent, useTemplateRef } from 'vue';
import { definePageMeta } from '#imports';
import { useSectionBreadcrumb } from '../../../composables/breadcrumb';
import { useToast } from '../../../composables/toast';
import { useDataView } from '../../../composables/data-view';
import { LayoutKey, LayoutNavigationID } from '../../../config/layout';
import { buildSearchCondition } from '../../../utils';

const SORT_KEYS = ['virtualPath', 'updatedAt'];

export default defineComponent({
    components: {
        AEntityDataView,
        FMasterImageCommand,
        FMasterImageStatusSummary,
        FProcessStatus,
        VCBreadcrumb,
        VCButton,
        VCFilterField,
        VCFilterSearch,
        VCIcon,
        VCLink,
        VCTimeago,
    },
    setup() {
        definePageMeta({
            [LayoutKey.NAVIGATION_ID]: LayoutNavigationID.ADMIN,
            [LayoutKey.REQUIRED_LOGGED_IN]: true,
            [LayoutKey.REQUIRED_PERMISSIONS]: [
                PermissionName.MASTER_IMAGE_MANAGE,
            ],
        });

        const toast = useToast();

        const breadcrumbItems = useSectionBreadcrumb({
            root: {
                label: 'Admin',
                url: '/admin',
                icon: 'fa6-solid:gear',
            },
            section: {
                label: 'Master Images',
                url: '/admin/master-images',
                icon: 'fa6-solid:atom',
            },
        });

        const columns: TableColumn<MasterImage>[] = withSortableColumns([
            {
                key: 'buildStatus', 
                label: 'Status', 
                headerClass: 'text-left', 
                cellClass: 'text-left',
            },
            {
                key: 'virtualPath', 
                label: 'Path', 
                headerClass: 'text-left', 
                cellClass: 'text-left',
            },
            {
                key: 'buildSize', 
                label: 'Size', 
                headerClass: 'text-right', 
                cellClass: 'text-right',
            },
            {
                key: 'updatedAt', 
                label: 'Updated', 
                headerClass: 'text-left', 
                cellClass: 'text-left',
            },
            {
                key: 'options', 
                label: '', 
                cellClass: 'text-right', 
            },
        ], SORT_KEYS);

        const summary = useTemplateRef<{ reload: () => Promise<void> }>('summary');

        const view = useDataView({
            filters: ['q', 'in', 'status'],
            sort: {
                allowed: SORT_KEYS,
                fallback: [{ key: 'virtualPath', direction: 'asc' }],
                multiple: true,
            },
        });

        // The summary is the status filter; "all" is the absent value.
        const statuses = Object.values(MasterImageStatusFilter);
        const status = computed<`${MasterImageStatusFilter}`>({
            get: () => statuses.find((el) => el === view.filter.values.value.status) ?? MasterImageStatusFilter.ALL,
            set: (value) => {
                void view.filter.set({ status: value === MasterImageStatusFilter.ALL ? '' : value });
            },
        });

        const query = computed(() => {
            const values = view.filter.values.value;

            return {
                filters: composeFilters(buildMasterImageStatusFilters(status.value), [
                    buildSearchCondition(values.q, values.in, MASTER_IMAGE_SEARCH_FIELDS),
                ]),
                sorts: view.sorts.value,
            };
        });

        const handleExecuted = () => {
            summary.value?.reload();
        };

        const handleFailed = (e: Error) => {
            toast.show({ body: e.message, variant: 'warning' }, { pos: 'top-center' });
        };

        const formatSize = (value: number | null) => (typeof value === 'number' ? humanFileSize(value) : '–');

        return {
            FMasterImages,
            VCLink,
            columns,
            formatSize,
            handleExecuted,
            handleFailed,
            query,
            resolveTextColorClass,
            searchFields: [
                { value: 'name', label: 'Name' },
                { value: 'virtualPath', label: 'Path' },
            ],
            set: view.filter.set,
            status,
            summary,
            breadcrumbItems,
            values: view.filter.values,
            view,
        };
    },
});
</script>
<template>
    <div>
        <VCBreadcrumb
            :items="breadcrumbItems"
        />

        <div class="mb-2 flex flex-row flex-wrap items-start gap-3">
            <div>
                <h1 class="title no-border mb-0">
                    <VCIcon
                        name="fa6-solid:atom"
                        class="me-1"
                    /> Master Images
                </h1>
                <p class="mt-1 text-sm text-fg-muted">
                    Base images used to build analysis images. Sync reads them from the GitHub repository;
                    each image is then built and pushed to every registered registry.
                </p>
            </div>
            <div class="ms-auto">
                <FMasterImageCommand
                    :command="'sync'"
                    @executed="handleExecuted"
                    @failed="handleFailed"
                >
                    <template #default="props">
                        <VCButton
                            color="primary"
                            @click.prevent="props.execute"
                        >
                            <span class="me-2">{{ props.commandText }}</span> <VCIcon
                                :name="props.iconName"
                                :class="props.iconClass"
                            />
                        </VCButton>
                    </template>
                </FMasterImageCommand>
            </div>
        </div>
        <AEntityDataView
            :view="view"
            :component="FMasterImages"
            :query="query"
            :columns="columns"
        >
            <template #cell-buildStatus="{ row }">
                <FProcessStatus :value="row.buildStatus">
                    <template #default="{ value, iconName, iconClass, classSuffix }">
                        <span class="whitespace-nowrap">
                            <VCIcon
                                :name="iconName"
                                :class="[iconClass, resolveTextColorClass(classSuffix)]"
                            /> <span class="ms-1">{{ value }}</span>
                        </span>
                    </template>
                </FProcessStatus>
            </template>
            <template #cell-virtualPath="{ row }">
                <VCLink
                    :to="'/admin/master-images/' + row.id"
                    class="font-mono text-sm"
                >
                    {{ row.virtualPath }}
                </VCLink>
            </template>
            <template #cell-buildSize="{ row }">
                <span class="tabular-nums">{{ formatSize(row.buildSize) }}</span>
            </template>
            <template #cell-updatedAt="{ row }">
                <VCTimeago :datetime="row.updatedAt" />
            </template>
            <template #cell-options="{ row }">
                <div class="flex items-center justify-end gap-1">
                    <FMasterImageCommand
                        :key="row.id"
                        :command="'build'"
                        :entity="row"
                        :with-icon="true"
                        :with-text="false"
                        @executed="handleExecuted"
                        @failed="handleFailed"
                    />
                    <VCButton
                        :as="VCLink"
                        aria-label="Details"
                        size="xs"
                        color="primary"
                        variant="outline"
                        :to="'/admin/master-images/' + row.id"
                    >
                        <VCIcon name="fa6-solid:bars" />
                    </VCButton>
                </div>
            </template>
            <template #filters>
                <VCFilterSearch
                    :model-value="values.q"
                    :field="values.in"
                    :fields="searchFields"
                    @update:model-value="set({ q: $event })"
                    @update:field="set({ in: $event })"
                />
                <VCFilterField label="Build status">
                    <FMasterImageStatusSummary
                        ref="summary"
                        v-model="status"
                    />
                </VCFilterField>
            </template>
        </AEntityDataView>
    </div>
</template>
