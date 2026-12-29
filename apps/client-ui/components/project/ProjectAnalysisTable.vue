<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script setup lang="ts">
import type { Analysis } from '@privateaim/core-kit';
import { FAnalysisStageRail, FDisplayName } from '@privateaim/client-vue';
import { PermissionName } from '@privateaim/kit';
import { VCButton } from '@vuecs/button';
import { VCIcon } from '@vuecs/icon';
import { VCLink } from '@vuecs/link';
import type { TableCellSlotProps, TableColumn, TableSortState } from '@vuecs/table';
import { VCTable, VCTableEmpty, VCTableLoading } from '@vuecs/table';
import { VCTimeago } from '@vuecs/timeago';
import type { VNode } from 'vue';
import { computed, useSlots } from 'vue';
import { TONE_CLASS, describeAnalysisProgress } from './helpers';
import ProjectRecordDelete from './ProjectRecordDelete.vue';

/**
 * The analyses of a project. The caller picks the columns: `displayName`,
 * `progress`, `updatedAt` and `options` are drawn here, any other one (or a
 * replacement) through its `cell-<key>` slot. The image stands below the name
 * when the list loads the `masterImage` relation.
 *
 * VCTable renders its rows without a key, so a re-ordered page reuses each
 * row's cells: stateful cells are keyed by the row id.
 */
const props = withDefaults(defineProps<{
    data: Analysis[],
    columns: TableColumn<Analysis>[],
    sort?: TableSortState,
    busy?: boolean,
    /** Whether the steps fill their column; its width is up to the caller. */
    wide?: boolean,
    /** Shown when there is no row. */
    empty?: string,
}>(), {
    sort: () => [],
    busy: false,
    wide: false,
    empty: 'No analyses yet',
});

const emit = defineEmits<{
    deleted: [entity: Analysis],
    updated: [entity: Analysis],
    'update:sort': [sort: TableSortState],
}>();

defineSlots<{
    [name: `cell-${string}`]: (props: TableCellSlotProps<Analysis> & {
        deleted: (entity: Analysis) => void,
        updated: (entity: Analysis) => void,
    }) => VNode[],
}>();

const slots = useSlots();

// A function, not a computed: `slots` is not reactive.
const cellSlots = () => Object.keys(slots).filter((name): name is `cell-${string}` => name.startsWith('cell-'));

const handleDeleted = (entity: Analysis) => emit('deleted', entity);
const handleUpdated = (entity: Analysis) => emit('updated', entity);

const progress = computed(() => new Map(props.data.map((entity) => {
    const {
        step, 
        status, 
        tone, 
    } = describeAnalysisProgress(entity);

    return [entity.id, {
        step, 
        status, 
        statusClass: TONE_CLASS[tone], 
    }];
})));
</script>
<template>
    <VCTable
        class="min-w-[38rem]"
        aria-label="Analyses"
        :sort="sort"
        :data="data"
        :columns="columns"
        :busy="busy"
        scrollable
        must-sort
        multi-sort
        @update:sort="emit('update:sort', $event)"
    >
        <template #cell-displayName="{ row }">
            <VCLink
                :to="'/analyses/' + row.id"
                class="line-clamp-2 max-w-80 break-words font-bold"
            >
                <FDisplayName
                    :name="row.name"
                    :display-name="row.displayName"
                />
            </VCLink>
            <span
                v-if="row.masterImage"
                class="block max-w-80 truncate font-mono text-xs text-fg-muted"
            >{{ row.masterImage.virtualPath || row.masterImage.name }}</span>
        </template>
        <!-- the names of the steps stand in the rows -->
        <template #header-progress="{ column }">
            <span class="sr-only">{{ column.label }}</span>
        </template>
        <template #cell-progress="{ row }">
            <!-- the least width at which the names of the steps keep apart -->
            <FAnalysisStageRail
                :entity="row"
                :current="progress.get(row.id)"
                compact
                class="min-w-[18.5rem]"
                :class="wide ? '' : 'max-w-[20.3125rem]'"
            />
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
                    :to="'/analyses/' + row.id"
                    size="xs"
                    color="neutral"
                    aria-label="Open analysis"
                >
                    <VCIcon name="fa6-solid:bars" />
                </VCButton>
                <ProjectRecordDelete
                    :key="row.id"
                    :entity-id="row.id"
                    entity-type="analysis"
                    :permission="PermissionName.ANALYSIS_DELETE"
                    :realm-id="row.realmId"
                    @deleted="handleDeleted(row)"
                />
            </div>
        </template>
        <template
            v-for="name in cellSlots()"
            :key="name"
            #[name]="cell"
        >
            <slot
                :name="name"
                v-bind="cell"
                :deleted="handleDeleted"
                :updated="handleUpdated"
            />
        </template>
        <VCTableLoading />
        <VCTableEmpty :content="empty" />
    </VCTable>
</template>
