<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script setup lang="ts">
import type { ProjectNode } from '@privateaim/core-kit';
import { NodeType } from '@privateaim/core-kit';
import type { NodeAvatarStatus } from '@privateaim/client-vue';
import { FNodeAvatar, toProjectNodeApprovalState } from '@privateaim/client-vue';
import { PermissionName } from '@privateaim/kit';
import type { TableCellSlotProps, TableColumn, TableSortState } from '@vuecs/table';
import { VCTable, VCTableEmpty, VCTableLoading } from '@vuecs/table';
import { VCTimeago } from '@vuecs/timeago';
import type { VNode } from 'vue';
import { computed, useSlots } from 'vue';
import { TONE_CLASS } from '../project/helpers';
import ProjectRecordDelete from '../project/ProjectRecordDelete.vue';
import type { ProjectTone } from '../project/types';

/**
 * The nodes of a project. The caller picks the columns: `node`, `type`,
 * `approvalStatus`, `comment`, `updatedAt` and `options` are drawn here, any
 * other one (or a replacement) through its `cell-<key>` slot.
 *
 * VCTable renders its rows without a key, so a re-ordered page reuses each
 * row's cells: stateful cells are keyed by the row id.
 */
const props = withDefaults(defineProps<{
    data: ProjectNode[],
    columns: TableColumn<ProjectNode>[],
    sort?: TableSortState,
    busy?: boolean,
    /** Shown when there is no row. */
    empty?: string,
}>(), {
    sort: () => [],
    busy: false,
    empty: 'No nodes yet',
});

const emit = defineEmits<{
    deleted: [entity: ProjectNode],
    failed: [error: Error, entity: ProjectNode],
    updated: [entity: ProjectNode],
    'update:sort': [sort: TableSortState],
}>();

defineSlots<{
    [name: `cell-${string}`]: (props: TableCellSlotProps<ProjectNode> & {
        deleted: (entity: ProjectNode) => void,
        updated: (entity: ProjectNode) => void,
    }) => VNode[],
}>();

const slots = useSlots();

// A function, not a computed: `slots` is not reactive.
const cellSlots = () => Object.keys(slots).filter((name): name is `cell-${string}` => name.startsWith('cell-'));

const handleDeleted = (entity: ProjectNode) => emit('deleted', entity);
const handleUpdated = (entity: ProjectNode) => emit('updated', entity);

const STATUS: Record<NodeAvatarStatus, { label: string, tone: ProjectTone }> = {
    approved: { label: 'Approved', tone: 'success' },
    pending: { label: 'Pending', tone: 'warning' },
    rejected: { label: 'Rejected', tone: 'error' },
};

const getStatus = (entity: ProjectNode) => STATUS[toProjectNodeApprovalState(entity.approvalStatus)];

// below the name unless the table has a column of its own for it
const hasCommentColumn = computed(() => props.columns.some((column) => column.key === 'comment'));
</script>
<template>
    <VCTable
        class="min-w-[38rem]"
        aria-label="Nodes"
        :sort="sort"
        :data="data"
        :columns="columns"
        :busy="busy"
        scrollable
        must-sort
        @update:sort="emit('update:sort', $event)"
    >
        <template #cell-node="{ row }">
            <div class="flex min-w-0 items-center gap-2.5">
                <FNodeAvatar
                    :name="row.node?.name ?? row.nodeId"
                    :status="toProjectNodeApprovalState(row.approvalStatus)"
                />
                <div
                    class="min-w-0"
                    :class="hasCommentColumn ? 'max-w-48' : 'max-w-80'"
                >
                    <span
                        class="block truncate font-bold"
                        :title="row.node?.name"
                    >{{ row.node?.name ?? row.nodeId }}</span>
                    <span
                        v-if="row.comment && !hasCommentColumn"
                        class="block truncate text-xs text-fg-muted"
                        :title="row.comment"
                    >“{{ row.comment }}”</span>
                </div>
            </div>
        </template>
        <template #cell-type="{ row }">
            <span class="text-sm text-fg-muted">{{ row.node?.type === NodeType.AGGREGATOR ? 'Aggregator' : 'Default' }}</span>
        </template>
        <template #cell-approvalStatus="{ row }">
            <span
                class="text-sm font-bold"
                :class="TONE_CLASS[getStatus(row).tone]"
            >{{ getStatus(row).label }}</span>
        </template>
        <template #cell-comment="{ row }">
            <span
                class="block max-w-40 truncate text-sm text-fg-muted"
                :title="row.comment ?? undefined"
            >{{ row.comment || '–' }}</span>
        </template>
        <template #cell-updatedAt="{ row }">
            <span class="whitespace-nowrap text-sm text-fg-muted">
                <VCTimeago :datetime="row.updatedAt" />
            </span>
        </template>
        <template #cell-options="{ row }">
            <div class="flex items-center justify-end gap-1">
                <ProjectRecordDelete
                    :key="row.id"
                    :entity-id="row.id"
                    entity-type="projectNode"
                    :permission="PermissionName.PROJECT_UPDATE"
                    :realm-id="row.projectRealmId"
                    :prompt="{
                        title: `Remove ${row.node?.name ?? 'the node'} from the project?`,
                        description: row.node?.type === NodeType.AGGREGATOR ?
                            'You can add the node again later.' :
                            'If you add the node again, it has to approve the project again.',
                        confirmLabel: 'Remove',
                    }"
                    :aria-label="`Remove ${row.node?.name ?? 'the node'} from the project`"
                    @deleted="handleDeleted(row)"
                    @failed="emit('failed', $event, row)"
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
