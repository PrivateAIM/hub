<!--
  - Copyright (c) 2021-2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script setup lang="ts">
import { AEntityCollectionView, AEntityTable, composeFilters } from '@authup/client-web-components';
import { usePermissionCheck } from '@authup/client-web-kit';
import {
    FEntityDelete,
    RegistryList,
    injectCoreHTTPClient,
    useGlobalManageCheck,
} from '@privateaim/client-vue';
import type { Registry } from '@privateaim/core-kit';
import { DomainType } from '@privateaim/core-kit';
import { PermissionName } from '@privateaim/kit';
import { VCButton } from '@vuecs/button';
import { VCFilterSearch } from '@vuecs/filters';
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

// `name` is not in the registry endpoint's sort allow-list
const SORT_KEYS = ['createdAt', 'updatedAt'];

definePageMeta({
    [LayoutKey.NAVIGATION_ID]: LayoutNavigationID.ADMIN,
    [LayoutKey.REQUIRED_LOGGED_IN]: true,
});

const canManage = useGlobalManageCheck(PermissionName.REGISTRY_MANAGE);
// as the registry page's route guard
const canOpen = usePermissionCheck({
    name: [
        PermissionName.REGISTRY_MANAGE,
        PermissionName.REGISTRY_PROJECT_MANAGE,
    ],
});

const view = useCollectionView({
    filters: ['q'],
    sort: {
        allowed: SORT_KEYS,
        fallback: [{ key: 'updatedAt', direction: 'desc' }],
        multiple: true,
    },
});

const { set, values } = view.filter;

const query = computed(() => ({
    filters: composeFilters(undefined, [
        buildSearchCondition(values.value.q, '', ['name']),
    ]),
    sorts: view.sorts.value,
}));

const client = injectCoreHTTPClient();
const activity = useTemplateRef('activity');

const count : EntityCountQuery = (page) => client.registry.getMany({ fields: ['id'], ...page });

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
</script>
<template>
    <AEntityCollectionView
        :view="view"
        :component="RegistryList"
        :query="query"
        @deleted="activity?.refresh()"
    >
        <template #header>
            <!-- registries belong to no realm, nor do their events -->
            <EntityActivity
                ref="activity"
                :type="DomainType.REGISTRY"
                :count="count"
            />
        </template>
        <template #body="page">
            <AEntityTable
                :view="view"
                :page="page"
                :columns="columns"
            >
                <template #cell-options="{ row, deleted }">
                    <div
                        v-if="canOpen"
                        class="flex items-center"
                    >
                        <VCButton
                            :as="VCLink"
                            :to="'/admin/registry/' + row.id + (canManage ? '' : '/projects')"
                            aria-label="Overview"
                            title="Overview"
                            size="xs"
                            color="primary"
                            variant="outline"
                        >
                            <VCIcon name="fa6-solid:bars" />
                        </VCButton>
                        <FEntityDelete
                            v-if="canManage"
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
            </AEntityTable>
        </template>
        <template #filters>
            <VCFilterSearch
                :model-value="values.q"
                @update:model-value="set({ q: $event })"
            />
        </template>
    </AEntityCollectionView>
</template>
