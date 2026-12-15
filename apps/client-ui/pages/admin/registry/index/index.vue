<!--
  - Copyright (c) 2021-2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import { AEntityDataView, composeFilters } from '@authup/client-web-components';
import { usePermissionCheck } from '@authup/client-web-kit';
import { FEntityDelete, RegistryList } from '@privateaim/client-vue';
import type { Registry } from '@privateaim/core-kit';
import { PermissionName } from '@privateaim/kit';
import { VCButton } from '@vuecs/button';
import { VCFilterSearch } from '@vuecs/filters';
import { VCIcon } from '@vuecs/icon';
import { VCLink } from '@vuecs/link';
import type { TableColumn } from '@vuecs/table';
import { withSortableColumns } from '@vuecs/table';
import { VCTimeago } from '@vuecs/timeago';
import { computed } from 'vue';
import { defineNuxtComponent } from '#app';
import { definePageMeta } from '#imports';
import { useDataView } from '~/composables/data-view';
import { LayoutKey, LayoutNavigationID } from '~/config/layout';
import { buildSearchCondition } from '~/utils';

// `name` is not in the registry endpoint's sort allow-list
const SORT_KEYS = ['createdAt', 'updatedAt'];

export default defineNuxtComponent({
    components: {
        AEntityDataView,
        FEntityDelete,
        VCButton,
        VCFilterSearch,
        VCIcon,
        VCTimeago,
    },
    emits: ['deleted'],
    setup(_props, { emit }) {
        definePageMeta({
            [LayoutKey.NAVIGATION_ID]: LayoutNavigationID.ADMIN,
            [LayoutKey.REQUIRED_LOGGED_IN]: true,
        });

        const canManage = usePermissionCheck({ name: PermissionName.REGISTRY_MANAGE });

        const view = useDataView({
            filters: ['q'],
            sort: {
                allowed: SORT_KEYS,
                fallback: [{ key: 'updatedAt', direction: 'desc' }],
                multiple: true,
            },
        });

        const query = computed(() => ({
            filters: composeFilters(undefined, [
                buildSearchCondition(view.filter.values.value.q, '', ['name']),
            ]),
            sorts: view.sorts.value,
        }));

        const columns: TableColumn<Registry>[] = withSortableColumns([
            {
                key: 'name',
                label: 'Name',
                headerClass: 'text-left',
                cellClass: 'text-left',
            },
            {
                key: 'createdAt',
                label: 'Created At',
                initialSortDirection: 'desc',
                headerClass: 'text-center',
                cellClass: 'text-center',
            },
            {
                key: 'updatedAt',
                label: 'Updated At',
                initialSortDirection: 'desc',
                headerClass: 'text-left',
                cellClass: 'text-left',
            },
            {
                key: 'options',
                label: '',
                cellClass: 'text-left',
            },
        ], SORT_KEYS);

        return {
            RegistryList,
            VCLink,
            canManage,
            columns,
            handleDeleted: (item: Registry) => emit('deleted', item),
            query,
            set: view.filter.set,
            values: view.filter.values,
            view,
        };
    },
});
</script>
<template>
    <AEntityDataView
        :view="view"
        :component="RegistryList"
        :query="query"
        :columns="columns"
        @deleted="handleDeleted"
    >
        <template #cell-options="{ row, deleted }">
            <div
                v-if="canManage"
                class="flex items-center"
            >
                <VCButton
                    :as="VCLink"
                    :to="'/admin/registry/' + row.id"
                    aria-label="Overview"
                    title="Overview"
                    size="xs"
                    color="primary"
                    variant="outline"
                >
                    <VCIcon name="fa6-solid:bars" />
                </VCButton>
                <FEntityDelete
                    :key="row.id"
                    size="sm"
                    class="ms-1"
                    :entity-id="row.id"
                    entity-type="registry"
                    :with-text="false"
                    @deleted="deleted"
                />
            </div>
        </template>
        <template #cell-createdAt="{ row }">
            <VCTimeago :datetime="row.createdAt" />
        </template>
        <template #cell-updatedAt="{ row }">
            <VCTimeago :datetime="row.updatedAt" />
        </template>
        <template #filters>
            <VCFilterSearch
                :model-value="values.q"
                @update:model-value="set({ q: $event })"
            />
        </template>
    </AEntityDataView>
</template>
