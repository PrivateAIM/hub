<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script setup lang="ts">
import { usePermissionCheck } from '@authup/client-web-kit';
import type { NodeComponent } from '@privateaim/core-kit';
import { NodeComponentStatus, NodeType } from '@privateaim/core-kit';
import { PermissionName } from '@privateaim/kit';
import { VCButton } from '@vuecs/button';
import { VCLink } from '@vuecs/link';
import { VCTimeago } from '@vuecs/timeago';
import { computed } from 'vue';
import { TONE_CLASS } from '../project/helpers';
import type { ProjectTone } from '../project/types';
import { describeNodeHealth } from './helpers';
import type { DashboardNode } from './types';

/** The nodes as tiles, with the components of the selected one below. */
const props = defineProps<{
    nodes: DashboardNode[],
    /** How many nodes there are, once it is known. */
    total?: number,
    /** How many of them are online, if the user may read it. */
    online?: number,
    selected?: DashboardNode,
    /** How many nodes can still be loaded. */
    remaining: number,
    busy?: boolean,
}>();

const emit = defineEmits<{
    more: [],
    select: [id: string],
}>();

// what opens the admin pages of the nodes
const canOpen = usePermissionCheck({
    name: [
        PermissionName.NODE_CREATE,
        PermissionName.NODE_UPDATE,
        PermissionName.NODE_DELETE,
    ],
});

const note = computed(() => {
    const hint = 'Pick a node to see its components.';

    return props.total && props.online !== undefined ?
        `${props.online} of ${props.total} nodes online. ${hint}` :
        hint;
});

const HEALTH_TONE: Record<string, ProjectTone> = {
    offline: 'error',
    error: 'error',
    healthy: 'success',
};

const STATUS: Record<string, {
    label: string, 
    tone: ProjectTone, 
    color: string 
}> = {
    [NodeComponentStatus.OK]: {
        label: 'Ok', 
        tone: 'success', 
        color: 'var(--dashboard-success)', 
    },
    [NodeComponentStatus.ERROR]: {
        label: 'Error', 
        tone: 'error', 
        color: 'var(--dashboard-error)', 
    },
    [NodeComponentStatus.DISABLED]: {
        label: 'Disabled', 
        tone: 'neutral', 
        color: 'var(--dashboard-idle)', 
    },
};

const describeComponent = ({ status }: NodeComponent) => STATUS[status] ??
    {
        label: status, 
        tone: 'neutral' as const, 
        color: 'var(--dashboard-idle)', 
    };

const getBarColor = (entry: DashboardNode, component: NodeComponent) => (entry.node.online ?
    describeComponent(component).color :
    'var(--dashboard-idle)');

const getTone = (entry: DashboardNode) => TONE_CLASS[HEALTH_TONE[entry.health?.state ?? ''] ?? 'neutral'];

const reportedAt = computed(() => (props.selected?.components ?? [])
    .map((component) => component.reportedAt)
    .sort((a, b) => Date.parse(b) - Date.parse(a))[0]);

const detail = computed(() => {
    const type = props.selected?.node.type === NodeType.AGGREGATOR ? 'Aggregator' : 'Default';

    return props.selected?.node.online ? type : `${type} · Offline`;
});

const describeMeasure = (component: NodeComponent) => {
    if (component.status === NodeComponentStatus.OK) {
        return typeof component.latency === 'number' ? `${Math.round(component.latency)} ms` : '';
    }

    return component.message ?? '';
};
</script>
<template>
    <div>
        <div class="flex items-baseline justify-between gap-3 pb-2 pt-3">
            <div class="min-w-0">
                <h2 class="text-base">
                    Node health
                </h2>
                <p class="text-xs text-fg-muted">
                    {{ note }}
                </p>
            </div>
            <VCLink
                v-if="canOpen"
                to="/admin/nodes"
                class="whitespace-nowrap text-sm font-bold text-primary-600 hover:underline"
            >
                Nodes <span aria-hidden="true">→</span>
            </VCLink>
        </div>

        <p
            v-if="total === 0"
            class="text-sm text-fg-muted"
        >
            There are no nodes yet.
        </p>
        <div class="grid grid-cols-[repeat(auto-fill,minmax(8rem,1fr))] gap-2">
            <button
                v-for="entry in nodes"
                :key="entry.node.id"
                type="button"
                class="flex min-w-0 cursor-pointer flex-col gap-1.5 rounded-md border-2 px-2.5 py-2 text-left
                       focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
                :class="entry.node.id === selected?.node.id ? 'border-fg bg-bg-muted' : 'border-(--dashboard-line) hover:bg-bg-muted'"
                :aria-pressed="entry.node.id === selected?.node.id"
                @click="emit('select', entry.node.id)"
            >
                <span
                    class="w-full truncate text-sm font-bold"
                    :title="entry.node.name"
                >{{ entry.node.name }}</span>
                <span
                    aria-hidden="true"
                    class="flex h-[7px] w-full gap-0.5"
                >
                    <span
                        v-for="component in entry.components ?? []"
                        :key="component.id"
                        class="flex-1 rounded-sm"
                        :class="{ 'opacity-40': !entry.node.online }"
                        :style="{ backgroundColor: getBarColor(entry, component) }"
                        :title="`${component.name}: ${describeComponent(component).label}`"
                    />
                    <span
                        v-if="!entry.components?.length"
                        class="flex-1 rounded-sm bg-(--dashboard-line)"
                    />
                </span>
                <span
                    class="text-xs font-bold"
                    :class="getTone(entry)"
                >{{ !entry.health && busy ? '…' : describeNodeHealth(entry.health) }}</span>
            </button>
        </div>

        <VCButton
            v-if="remaining > 0"
            class="mt-3"
            size="sm"
            color="neutral"
            :disabled="busy"
            @click="emit('more')"
        >
            Show more ({{ remaining }})
        </VCButton>

        <div
            v-if="selected"
            aria-live="polite"
            data-node-detail
            class="mt-3.5 scroll-mb-4 border-t border-(--dashboard-line) pt-3"
        >
            <div class="mb-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <p class="min-w-0 break-words">
                    <strong>{{ selected.node.name }}</strong>
                    <span class="ml-1.5 text-xs text-fg-muted">
                        {{ detail }}
                        <template v-if="reportedAt">
                            · Last report
                            <VCTimeago
                                :key="reportedAt"
                                :datetime="reportedAt"
                            />
                        </template>
                    </span>
                </p>
                <VCLink
                    v-if="canOpen"
                    :to="`/admin/nodes/${selected.node.id}`"
                    class="text-sm font-bold text-primary-600 hover:underline"
                >
                    Open node <span aria-hidden="true">→</span>
                </VCLink>
            </div>
            <ul
                v-if="selected.components?.length"
                class="grid grid-cols-[repeat(auto-fit,minmax(min(15rem,100%),1fr))] gap-x-6"
            >
                <li
                    v-for="component in selected.components"
                    :key="component.id"
                    class="flex min-h-[1.875rem] min-w-0 items-center gap-2 text-sm"
                >
                    <span
                        aria-hidden="true"
                        class="h-2.5 w-2.5 flex-none rounded-sm"
                        :style="{ backgroundColor: describeComponent(component).color }"
                    />
                    <span class="min-w-0 flex-none font-mono text-xs">{{ component.name }}</span>
                    <span
                        class="min-w-0 flex-1 truncate text-right text-xs text-fg-muted"
                        :title="describeMeasure(component)"
                    >{{ describeMeasure(component) }}</span>
                    <span
                        class="font-bold"
                        :class="TONE_CLASS[describeComponent(component).tone]"
                    >{{ describeComponent(component).label }}</span>
                </li>
            </ul>
            <p
                v-else
                class="text-sm text-fg-muted"
            >
                <template v-if="selected.components">
                    This node has not reported any components yet.
                </template>
                <template v-else>
                    {{ busy ? 'Loading the components …' : 'The components are not available.' }}
                </template>
            </p>
        </div>
    </div>
</template>
