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
    buildFilterBooleanCondition,
    composeFilters,
} from '@authup/client-web-components';
import { injectStore, storeToRefs, usePermissionCheck } from '@authup/client-web-kit';
import { FEntityDelete, FNodes, injectCoreHTTPClient } from '@privateaim/client-vue';
import type { Node } from '@privateaim/core-kit';
import { DomainType } from '@privateaim/core-kit';
import { PermissionName } from '@privateaim/kit';
import { VCButton } from '@vuecs/button';
import { VCFilterChoice, VCFilterField, VCFilterSearch } from '@vuecs/filters';
import { VCIcon } from '@vuecs/icon';
import { VCLink } from '@vuecs/link';
import type { TableColumn } from '@vuecs/table';
import { withSortableColumns } from '@vuecs/table';
import { VCTimeago } from '@vuecs/timeago';
import { computed, useTemplateRef } from 'vue';
import { definePageMeta } from '#imports';
import EntityActivity from '../../../../components/entity-activity/EntityActivity.vue';
import { useCollectionView } from '../../../../composables/collection/view';
import type { EntityCountQuery } from '../../../../composables/entity-counts';
import { LayoutKey, LayoutNavigationID } from '../../../../config/layout';
import { buildSearchCondition } from '../../../../utils';

const SORT_KEYS = ['name', 'createdAt', 'updatedAt'];

definePageMeta({
    [LayoutKey.NAVIGATION_ID]: LayoutNavigationID.ADMIN,
    [LayoutKey.REQUIRED_LOGGED_IN]: true,
});

const store = injectStore();
const { realmManagementId } = storeToRefs(store);

const canEdit = usePermissionCheck({ name: PermissionName.NODE_UPDATE });
const canDrop = usePermissionCheck({ name: PermissionName.NODE_DELETE });
const canView = computed(() => canEdit.value || canDrop.value);

const view = useCollectionView({
    filters: ['q', 'online', 'hidden'],
    sort: {
        allowed: SORT_KEYS,
        fallback: [{ key: 'updatedAt', direction: 'desc' }],
        multiple: true,
    },
});

const { set, values } = view.filter;

const query = computed(() => ({
    filters: composeFilters({ realmId: realmManagementId.value ?? null }, [
        buildSearchCondition(values.value.q, '', ['name']),
        buildFilterBooleanCondition('online', values.value.online),
        buildFilterBooleanCondition('hidden', values.value.hidden),
    ]),
    sorts: view.sorts.value,
}));

const client = injectCoreHTTPClient();
const activity = useTemplateRef('activity');

const count : EntityCountQuery = (page) => client.node.getMany({
    fields: ['id'],
    filters: { realmId: realmManagementId.value ?? null },
    ...page,
});

const columns: TableColumn<Node>[] = withSortableColumns([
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

const hiddenOptions = [
    { value: 'false', label: 'Visible' },
    { value: 'true', label: 'Hidden' },
];

const onlineOptions = [
    { value: 'true', label: 'Online' },
    { value: 'false', label: 'Offline' },
];
</script>
<template>
    <AEntityCollectionView
        :view="view"
        :component="FNodes"
        :query="query"
        @deleted="activity?.refresh()"
    >
        <template #header>
            <EntityActivity
                ref="activity"
                :type="DomainType.NODE"
                :count="count"
                :realm-id="realmManagementId ?? null"
            />
        </template>
        <template #body="page">
            <AEntityTable
                :view="view"
                :page="page"
                :columns="columns"
            >
                <template #cell-options="{ row, deleted }">
                    <div class="flex items-center">
                        <VCButton
                            v-if="canView"
                            :as="VCLink"
                            :to="'/admin/nodes/' + row.id"
                            aria-label="Details"
                            size="xs"
                            color="primary"
                            variant="outline"
                        >
                            <VCIcon name="fa6-solid:bars" />
                        </VCButton>
                        <FEntityDelete
                            v-if="canDrop"
                            :key="row.id"
                            size="sm"
                            class="ms-1"
                            :entity-id="row.id"
                            entity-type="node"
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
            </AEntityTable>
        </template>
        <template #filters>
            <VCFilterSearch
                :model-value="values.q"
                @update:model-value="set({ q: $event })"
            />
            <VCFilterField label="Status">
                <VCFilterChoice
                    v-bind="view.filter.bind('online')"
                    :options="onlineOptions"
                    label="Status"
                />
            </VCFilterField>
            <VCFilterField label="Visibility">
                <VCFilterChoice
                    v-bind="view.filter.bind('hidden')"
                    :options="hiddenOptions"
                    label="Visibility"
                />
            </VCFilterField>
        </template>
    </AEntityCollectionView>
</template>
