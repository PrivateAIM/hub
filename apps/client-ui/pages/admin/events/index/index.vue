<!--
  - Copyright (c) 2021-2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import {
    AEntityDataView,
    DATA_VIEW_PAGE_LIMIT,
    buildFilterValueCondition,
    composeFilters,
} from '@authup/client-web-components';
import { injectStore, storeToRefs, usePermissionCheck } from '@authup/client-web-kit';
import {
    FEntityDelete,
    FEventActor,
    FEventExpiring,
    FEvents,
} from '@privateaim/client-vue';
import { PermissionName } from '@privateaim/kit';
import type { Event } from '@privateaim/telemetry-kit';
import { EventScope } from '@privateaim/telemetry-kit';
import { VCButton } from '@vuecs/button';
import { VCFilterField, VCFilterSearch, VCFilterSelect } from '@vuecs/filters';
import { VCIcon } from '@vuecs/icon';
import { VCLink } from '@vuecs/link';
import type { TableColumn } from '@vuecs/table';
import { withSortableColumns } from '@vuecs/table';
import { VCTimeago } from '@vuecs/timeago';
import { computed, defineComponent } from 'vue';
import { definePageMeta } from '#imports';
import { useDataView } from '../../../../composables/data-view';
import { LayoutKey, LayoutNavigationID } from '../../../../config/layout';
import { buildEnumOptions, buildSearchCondition } from '../../../../utils';

// the only sort key the telemetry service allows
const SORT_KEYS = ['createdAt'];

export default defineComponent({
    components: {
        AEntityDataView,
        FEntityDelete,
        FEventActor,
        FEventExpiring,
        VCButton,
        VCFilterField,
        VCFilterSearch,
        VCFilterSelect,
        VCIcon,
        VCTimeago,
    },
    emits: ['deleted'],
    setup(_props, { emit }) {
        definePageMeta({
            [LayoutKey.NAVIGATION_ID]: LayoutNavigationID.ADMIN,
            [LayoutKey.REQUIRED_LOGGED_IN]: true,
        });

        const store = injectStore();
        const { realmManagementId } = storeToRefs(store);

        const canView = usePermissionCheck({ name: PermissionName.EVENT_READ });
        const canDrop = usePermissionCheck({ name: PermissionName.EVENT_DELETE });

        const view = useDataView({
            filters: ['q', 'in', 'scope'],
            sort: {
                allowed: SORT_KEYS,
                fallback: [{ key: 'createdAt', direction: 'desc' }],
            },
        });

        const query = computed(() => {
            const values = view.filter.values.value;

            return {
                filters: composeFilters({ realmId: [realmManagementId.value ?? null, null] }, [
                    buildSearchCondition(values.q, values.in, ['name', 'refType']),
                    buildFilterValueCondition('scope', values.scope),
                ]),
                sorts: view.sorts.value,
                pagination: { limit: DATA_VIEW_PAGE_LIMIT },
            };
        });

        const columns: TableColumn<Event>[] = withSortableColumns([
            {
                key: 'name',
                label: 'Name',
                headerClass: 'text-left',
                cellClass: 'text-left',
            },
            {
                key: 'scope',
                label: 'Scope',
                headerClass: 'text-left',
                cellClass: 'text-left',
            },
            {
                key: 'refType',
                label: 'Ref Type',
                headerClass: 'text-left',
                cellClass: 'text-left',
            },
            {
                key: 'refId',
                label: 'Ref ID',
                headerClass: 'text-left',
                cellClass: 'text-left',
            },
            {
                key: 'actor',
                label: 'Actor',
                headerClass: 'text-center',
                cellClass: 'text-center',
            },
            {
                key: 'expiring',
                label: 'Expiring?',
                headerClass: 'text-center',
                cellClass: 'text-center',
            },
            {
                key: 'createdAt',
                label: 'Created At',
                initialSortDirection: 'desc',
                headerClass: 'text-center',
                cellClass: 'text-center',
            },
            {
                key: 'options',
                label: '',
                cellClass: 'text-left',
            },
        ], SORT_KEYS);

        return {
            FEvents,
            VCLink,
            canDrop,
            canView,
            columns,
            handleDeleted: (item: Event) => emit('deleted', item),
            query,
            scopeOptions: buildEnumOptions(EventScope),
            searchFields: [
                { value: 'name', label: 'Name' },
                { value: 'refType', label: 'Ref type' },
            ],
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
        :component="FEvents"
        :query="query"
        :columns="columns"
        @deleted="handleDeleted"
    >
        <template #cell-scope="{ row }">
            {{ row.scope || '-' }}
        </template>
        <template #cell-actor="{ row }">
            <FEventActor
                :key="row.id"
                :entity="row"
            />
        </template>
        <template #cell-expiring="{ row }">
            <FEventExpiring
                :key="row.id"
                :entity="row"
                direction="row"
            />
        </template>
        <template #cell-createdAt="{ row }">
            <VCTimeago :datetime="row.createdAt" />
        </template>
        <template #cell-options="{ row, deleted }">
            <div class="flex items-center">
                <VCButton
                    v-if="canView"
                    :as="VCLink"
                    :to="'/admin/events/' + row.id"
                    aria-label="Details"
                    size="xs"
                    color="primary"
                    variant="outline"
                >
                    <VCIcon name="fa6-solid:share-from-square" />
                </VCButton>
                <FEntityDelete
                    v-if="canDrop"
                    :key="row.id"
                    service="telemetry"
                    size="sm"
                    class="ms-1"
                    :entity-id="row.id"
                    entity-type="event"
                    :with-text="false"
                    @deleted="deleted"
                />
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
            <VCFilterField label="Scope">
                <VCFilterSelect
                    v-bind="view.filter.bind('scope')"
                    :options="scopeOptions"
                    label="Scope"
                />
            </VCFilterField>
        </template>
    </AEntityDataView>
</template>
