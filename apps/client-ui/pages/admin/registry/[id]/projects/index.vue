<!--
  - Copyright (c) 2021-2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import {
    AEntityDataView,
    buildFilterValueCondition,
    composeFilters,
} from '@authup/client-web-components';
import { usePermissionCheck } from '@authup/client-web-kit';
import { FEntityDelete, RegistryProjectDetails, RegistryProjectList } from '@privateaim/client-vue';
import type { Registry, RegistryProject } from '@privateaim/core-kit';
import { RegistryProjectType } from '@privateaim/core-kit';
import { PermissionName } from '@privateaim/kit';
import { VCButton } from '@vuecs/button';
import { VCBadge } from '@vuecs/elements';
import { VCFilterField, VCFilterSearch, VCFilterSelect } from '@vuecs/filters';
import { VCIcon } from '@vuecs/icon';
import { VCLink } from '@vuecs/link';
import type { TableColumn } from '@vuecs/table';
import { withSortableColumns } from '@vuecs/table';
import { VCTimeago } from '@vuecs/timeago';
import type { PropType, Ref } from 'vue';
import { computed, defineComponent, ref } from 'vue';
import { definePageMeta, useToast } from '#imports';
import { useDataView } from '../../../../../composables/data-view';
import { LayoutKey, LayoutNavigationID } from '../../../../../config/layout';
import { buildEnumOptions, buildSearchCondition } from '../../../../../utils';

// `name` is not in the registry project endpoint's sort allow-list
const SORT_KEYS = ['createdAt', 'updatedAt'];

export default defineComponent({
    components: {
        AEntityDataView,
        FEntityDelete,
        RegistryProjectDetails,
        VCBadge,
        VCButton,
        VCFilterField,
        VCFilterSearch,
        VCFilterSelect,
        VCIcon,
        VCTimeago,
    },
    props: {
        entity: {
            type: Object as PropType<Registry>,
            required: true,
        },
    },
    setup(props) {
        definePageMeta({
            [LayoutKey.NAVIGATION_ID]: LayoutNavigationID.ADMIN,
            [LayoutKey.REQUIRED_LOGGED_IN]: true,
        });

        const toast = useToast();

        const canEdit = usePermissionCheck({ name: PermissionName.NODE_UPDATE });
        const canDrop = usePermissionCheck({ name: PermissionName.NODE_DELETE });
        const canView = computed(() => canEdit.value || canDrop.value);

        const view = useDataView({
            filters: ['q', 'in', 'type'],
            sort: {
                allowed: SORT_KEYS,
                fallback: [{ key: 'updatedAt', direction: 'desc' }],
                multiple: true,
            },
        });

        // No `+accountSecret` here, deliberately. Nothing on this page renders
        // it — the details modal passes only `item.id` to RegistryProjectDetails,
        // which re-resolves the record with its own `+accountSecret` — and since
        // the list's initial load is recorded into the hydration payload, a
        // gated column in a COLLECTION query would put every project's Harbor
        // robot secret into the served HTML document rather than into an XHR
        // response. Keep credential columns on the record read that displays them.
        const query = computed(() => {
            const values = view.filter.values.value;

            return {
                filters: composeFilters({ registryId: props.entity.id }, [
                    buildSearchCondition(values.q, values.in, ['name', 'externalName']),
                    buildFilterValueCondition('type', values.type),
                ]),
                sorts: view.sorts.value,
            };
        });

        const columns: TableColumn<RegistryProject>[] = withSortableColumns([
            {
                key: 'id',
                label: 'ID',
                headerClass: 'text-left',
                cellClass: 'text-left',
            },
            {
                key: 'type',
                label: 'Type',
                headerClass: 'text-left',
                cellClass: 'text-left',
            },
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

        const handleDeleted = () => {
            toast.show({ variant: 'success', body: 'The project was successfully deleted.' });
        };

        const modalShow = ref(false);
        const item : Ref<RegistryProject | null> = ref(null);

        const showDetails = (el: RegistryProject) => {
            item.value = el;

            modalShow.value = true;
        };

        return {
            RegistryProjectList,
            VCLink,
            canDrop,
            canView,
            columns,
            handleDeleted,
            item,
            modalShow,
            query,
            searchFields: [
                { value: 'name', label: 'Name' },
                { value: 'externalName', label: 'External name' },
            ],
            set: view.filter.set,
            showDetails,
            typeOptions: buildEnumOptions(RegistryProjectType),
            values: view.filter.values,
            view,
        };
    },
});
</script>
<template>
    <div>
        <AEntityDataView
            :view="view"
            :component="RegistryProjectList"
            :query="query"
            :columns="columns"
            @deleted="handleDeleted"
        >
            <template #cell-type="{ row }">
                <VCBadge class="bg-fg text-bg">
                    {{ row.type }}
                </VCBadge>
            </template>
            <template #cell-createdAt="{ row }">
                <VCTimeago :datetime="row.createdAt" />
            </template>
            <template #cell-updatedAt="{ row }">
                <VCTimeago :datetime="row.updatedAt" />
            </template>
            <template #cell-options="{ row, deleted }">
                <div class="flex items-center">
                    <VCButton
                        v-if="canView"
                        :as="VCLink"
                        :to="'/admin/registry/' + entity.id + '/projects/' + row.id"
                        aria-label="Open project"
                        size="xs"
                        color="primary"
                        variant="outline"
                    >
                        <VCIcon name="fa6-solid:bars" />
                    </VCButton>
                    <VCButton
                        aria-label="Show details"
                        size="xs"
                        color="neutral"
                        variant="outline"
                        class="ms-1 me-1"
                        @click.prevent="showDetails(row)"
                    >
                        <VCIcon name="fa6-solid:info" />
                    </VCButton>
                    <FEntityDelete
                        v-if="canDrop"
                        :key="row.id"
                        size="sm"
                        :entity-id="row.id"
                        entity-type="registryProject"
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
                <VCFilterField label="Type">
                    <VCFilterSelect
                        v-bind="view.filter.bind('type')"
                        :options="typeOptions"
                        label="Type"
                    />
                </VCFilterField>
            </template>
        </AEntityDataView>

        <VCModal v-model:open="modalShow">
            <VCModalContent class="modal-lg">
                <div class="modal-header">
                    <VCModalTitle class="modal-title">
                        <VCIcon name="fa6-solid:diagram-project" /> {{ item ? item.name : 'Unknown' }}
                    </VCModalTitle>
                    <VCModalClose class="btn-close" />
                </div>
                <div class="modal-body">
                    <RegistryProjectDetails
                        v-if="item"
                        :key="item.id"
                        :entity-id="item.id"
                        :realm-id="item.realmId"
                    />
                </div>
            </VCModalContent>
        </VCModal>
    </div>
</template>
