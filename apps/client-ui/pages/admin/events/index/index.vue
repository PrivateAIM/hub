<!--
  - Copyright (c) 2021-2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script setup lang="ts">
import {
    AEntityCollectionView,
    AEntityTable,
    ENTITY_COLLECTION_VIEW_PAGE_LIMIT,
    buildFilterDateConditions,
    buildFilterValueCondition,
    compactConditions,
    composeFilters,
    useDateRangeFilter,
} from '@authup/client-web-components';
import { injectStore, storeToRefs, usePermissionCheck } from '@authup/client-web-kit';
import { FEntityDelete, FEvents } from '@privateaim/client-vue';
import { PermissionName } from '@privateaim/kit';
import type { Event } from '@privateaim/telemetry-kit';
import { EventScope } from '@privateaim/telemetry-kit';
import { VCButton } from '@vuecs/button';
import { VCFilterField, VCFilterSearch, VCFilterSelect } from '@vuecs/filters';
import { VCFormDateRange } from '@vuecs/forms';
import { VCIcon } from '@vuecs/icon';
import { VCLink } from '@vuecs/link';
import type { TableColumn } from '@vuecs/table';
import { withSortableColumns } from '@vuecs/table';
import { VCTimeago } from '@vuecs/timeago';
import { computed } from 'vue';
import { definePageMeta } from '#imports';
import { useCollectionView } from '../../../../composables/collection-view';
import { LayoutKey, LayoutNavigationID } from '../../../../config/layout';
import {
    EVENT_REF_TYPE_OPTIONS,
    buildEnumOptions,
    buildSearchCondition,
    shortenId,
} from '../../../../utils';

// the only sort key the telemetry service allows
const SORT_KEYS = ['createdAt'];

definePageMeta({
    [LayoutKey.NAVIGATION_ID]: LayoutNavigationID.ADMIN,
    [LayoutKey.REQUIRED_LOGGED_IN]: true,
});

const store = injectStore();
const { realmManagementId } = storeToRefs(store);

const canView = usePermissionCheck({ name: PermissionName.EVENT_READ });
const canDrop = usePermissionCheck({ name: PermissionName.EVENT_DELETE });

const view = useCollectionView({
    filters: ['q', 'in', 'from', 'to', 'scope', 'ref'],
    sort: {
        allowed: SORT_KEYS,
        fallback: [{ key: 'createdAt', direction: 'desc' }],
    },
});

const { set, values } = view.filter;

const date = useDateRangeFilter(view.filter);

const query = computed(() => ({
    filters: composeFilters({ realmId: [realmManagementId.value ?? null, null] }, compactConditions([
        buildSearchCondition(values.value.q, values.value.in, ['name', 'refType']),
        ...buildFilterDateConditions('createdAt', values.value.from, values.value.to),
        buildFilterValueCondition('scope', values.value.scope),
        buildFilterValueCondition('refType', values.value.ref),
    ])),
    sorts: view.sorts.value,
    pagination: { limit: ENTITY_COLLECTION_VIEW_PAGE_LIMIT },
}));

const columns: TableColumn<Event>[] = withSortableColumns([
    {
        key: 'name',
        label: 'Name',
        headerClass: 'text-left',
        cellClass: 'text-left',
    },
    {
        key: 'ref',
        label: 'Ref',
        headerClass: 'text-left',
        cellClass: 'text-left',
    },
    {
        key: 'actor',
        label: 'Actor',
        headerClass: 'text-left',
        cellClass: 'text-left',
    },
    {
        key: 'requestIpAddress',
        label: 'IP address',
        headerClass: 'text-left',
        cellClass: 'text-left',
    },
    {
        key: 'createdAt',
        label: 'Created at',
        initialSortDirection: 'desc',
        headerClass: 'text-center',
        cellClass: 'text-center',
    },
    {
        key: 'options',
        label: '',
        cellClass: 'text-center',
    },
], SORT_KEYS);

const scopeOptions = buildEnumOptions(EventScope);

const searchFields = [
    { value: 'name', label: 'Name' },
    { value: 'refType', label: 'Ref type' },
];
</script>
<template>
    <AEntityCollectionView
        :view="view"
        :component="FEvents"
        :query="query"
    >
        <template #body="page">
            <AEntityTable
                :view="view"
                :page="page"
                :columns="columns"
            >
                <template #cell-name="{ row }">
                    <div class="leading-tight">
                        {{ row.name }}
                        <div class="text-xs text-fg-muted">
                            {{ row.scope }}.{{ row.name }}
                        </div>
                    </div>
                </template>
                <template #cell-ref="{ row }">
                    <div
                        v-if="row.refType"
                        class="leading-tight"
                    >
                        {{ row.refType }}
                        <div
                            v-if="row.refId"
                            class="text-xs text-fg-muted font-mono"
                            :title="row.refId"
                        >
                            {{ shortenId(row.refId) }}
                        </div>
                    </div>
                    <span v-else>&ndash;</span>
                </template>
                <template #cell-actor="{ row }">
                    <div
                        v-if="row.actorName || row.actorId"
                        class="leading-tight"
                    >
                        {{ row.actorName ?? row.actorId }}
                        <div
                            v-if="row.actorType"
                            class="text-xs text-fg-muted"
                        >
                            {{ row.actorType }}
                        </div>
                    </div>
                    <span v-else>&ndash;</span>
                </template>
                <template #cell-requestIpAddress="{ row }">
                    <span v-if="row.requestIpAddress">{{ row.requestIpAddress }}</span>
                    <span v-else>&ndash;</span>
                </template>
                <template #cell-createdAt="{ row }">
                    <VCTimeago :datetime="row.createdAt" />
                </template>
                <template #cell-options="{ row, deleted }">
                    <div class="flex items-center justify-center">
                        <VCButton
                            v-if="canView"
                            :as="VCLink"
                            :to="'/admin/events/' + row.id"
                            aria-label="Details"
                            title="Details"
                            size="sm"
                            color="primary"
                            variant="outline"
                        >
                            <template #leading>
                                <VCIcon name="fa6-solid:bars" />
                            </template>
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
            <VCFilterField label="Created at">
                <VCFormDateRange
                    v-model="date.range.value"
                    :presets="date.presets.value"
                    :from-label="date.labels.from"
                    :to-label="date.labels.to"
                    :presets-label="date.labels.presets"
                />
            </VCFilterField>
            <VCFilterField label="Scope">
                <VCFilterSelect
                    multiple
                    v-bind="view.filter.bind('scope')"
                    :options="scopeOptions"
                    label="Scope"
                />
            </VCFilterField>
            <VCFilterField label="Ref">
                <VCFilterSelect
                    multiple
                    v-bind="view.filter.bind('ref')"
                    :options="EVENT_REF_TYPE_OPTIONS"
                    label="Ref"
                />
            </VCFilterField>
        </template>
    </AEntityCollectionView>
</template>
