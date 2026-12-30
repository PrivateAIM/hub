<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script setup lang="ts">
import { injectStore, storeToRefs } from '@authup/client-web-kit';
import { injectCoreHTTPClient } from '@privateaim/client-vue';
import type { NodeComponent } from '@privateaim/core-kit';
import { NodeComponentStatus, NodeType } from '@privateaim/core-kit';
import { VCButton } from '@vuecs/button';
import { VCLink } from '@vuecs/link';
import { VCTimeago } from '@vuecs/timeago';
import {
    computed,
    nextTick,
    ref,
    watch,
} from 'vue';
import { createFailureReporter, useVisibleRefresh } from '../../../composables/dashboard/read';
import { useNodeHealth } from '../../../composables/entities/node/health';
import { useToast } from '../../../composables/toast';
import { TONE_CLASS } from '../project/helpers';
import type { ProjectTone } from '../project/types';
import { describeNodeHealth } from '../../dashboard/helpers';
import type { DashboardNode } from '../../dashboard/types';

/**
 * The nodes as tiles, with the components of the selected one beside them.
 * It reads on its own, so mount it only for users who may see it.
 */
const REFRESH_INTERVAL = 60_000;

const { realmId } = storeToRefs(injectStore());
const client = injectCoreHTTPClient();
const toast = useToast();

const {
    busy,
    failed,
    forbidden,
    load,
    loadMore,
    nodes,
    online,
    remaining,
    select,
    selected,
    total,
} = useNodeHealth({
    client,
    realmId,
    reporter: createFailureReporter(() => {
        toast.show({ variant: 'warning', body: 'The state of the nodes could not be loaded completely, so it may be missing or outdated.' });
    }),
});

useVisibleRefresh(load, REFRESH_INTERVAL);

const note = computed(() => {
    const hint = 'Pick a node to see its components.';

    return total.value && online.value !== undefined ?
        `${online.value} of ${total.value} nodes online. ${hint}` :
        hint;
});

const detailElement = ref<HTMLElement | null>(null);

// on a small screen the components are far below the tiles
const pick = async (id: string) => {
    select(id);

    await nextTick();

    detailElement.value?.scrollIntoView({ block: 'nearest' });
};

const gridElement = ref<HTMLElement | null>(null);

// the tiles there when more were asked for
let shown : Set<string> | undefined;

const showMore = () => {
    if (busy.value) {
        return;
    }

    shown = new Set(nodes.value.map((entry) => entry.node.id));

    void loadMore();
};

// the button goes with the last page, so the focus moves on to what it brought
watch([nodes, busy], async () => {
    if (!shown) {
        return;
    }

    const { size } = shown;
    const index = nodes.value.findIndex((entry) => !shown!.has(entry.node.id));

    // nothing new yet
    if (index === -1 && busy.value && nodes.value.length >= size) {
        return;
    }

    shown = undefined;

    const { activeElement } = document;

    // a mouse does not focus the button in every browser
    if (index === -1 || (activeElement !== document.body && !activeElement?.hasAttribute('data-more'))) {
        return;
    }

    await nextTick();

    gridElement.value?.querySelectorAll<HTMLElement>('button')[index]?.focus();
});

const HEALTH_TONE: Record<string, ProjectTone> = {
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
        color: 'var(--privateaim-status-success)', 
    },
    [NodeComponentStatus.ERROR]: {
        label: 'Error', 
        tone: 'error', 
        color: 'var(--privateaim-status-error)', 
    },
    [NodeComponentStatus.DISABLED]: {
        label: 'Disabled', 
        tone: 'neutral', 
        color: 'var(--privateaim-status-idle)', 
    },
};

const describeComponent = ({ status }: NodeComponent) => STATUS[status] ??
    {
        label: status, 
        tone: 'neutral' as const, 
        color: 'var(--privateaim-status-idle)', 
    };

const getBarColor = (entry: DashboardNode, component: NodeComponent) => (entry.node.online ?
    describeComponent(component).color :
    'var(--privateaim-status-idle)');

const getTone = (entry: DashboardNode) => TONE_CLASS[HEALTH_TONE[entry.health?.state ?? ''] ?? 'neutral'];

const describeHealth = (entry: DashboardNode) => (!entry.health && busy.value ? '…' : describeNodeHealth(entry.health));

const reportedAt = computed(() => (selected.value?.components ?? [])
    .map((component) => component.reportedAt)
    .sort((a, b) => Date.parse(b) - Date.parse(a))[0]);

const detail = computed(() => selected.value?.node.type === NodeType.AGGREGATOR ? 'Aggregator' : 'Default');

const describeMeasure = (component: NodeComponent) => {
    if (component.status === NodeComponentStatus.OK) {
        return typeof component.latency === 'number' ? `${Math.round(component.latency)} ms` : '';
    }

    return component.message ?? '';
};
</script>
<template>
    <section
        v-if="!forbidden"
        class="min-h-60 rounded-md border border-border bg-bg-elevated px-4 pb-4"
    >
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
        <p
            v-else-if="total === undefined && failed"
            class="text-sm text-fg-muted"
        >
            The nodes are not available.
        </p>
        <div class="gap-x-6 xl:grid xl:grid-cols-[minmax(0,1fr)_20rem] xl:items-start">
            <div>
                <div
                    ref="gridElement"
                    class="grid grid-cols-[repeat(auto-fill,minmax(8rem,1fr))] gap-2"
                >
                    <button
                        v-for="entry in nodes"
                        :key="entry.node.id"
                        type="button"
                        class="flex min-w-0 cursor-pointer flex-col gap-1.5 rounded-md border-2 px-2.5 py-2 text-left
                               focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
                        :class="entry.node.id === selected?.node.id ? 'border-fg bg-bg-muted' : 'border-(--dashboard-line) hover:bg-bg-muted'"
                        :aria-pressed="entry.node.id === selected?.node.id"
                        @click="pick(entry.node.id)"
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
                        >{{ describeHealth(entry) }}</span>
                    </button>
                </div>

                <VCButton
                    v-if="remaining > 0"
                    data-more
                    class="mt-3 aria-disabled:cursor-not-allowed aria-disabled:opacity-60"
                    size="sm"
                    color="neutral"
                    :aria-disabled="busy"
                    @click="showMore"
                >
                    Show more ({{ remaining }})
                </VCButton>
            </div>

            <div
                v-if="selected"
                ref="detailElement"
                class="mt-3.5 scroll-mb-4 border-t border-(--dashboard-line) pt-3
                       xl:sticky xl:top-4 xl:mt-0 xl:border-l xl:border-t-0 xl:pl-6 xl:pt-0"
            >
                <div class="mb-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <p class="min-w-0 break-words">
                        <span aria-live="polite">
                            <strong>{{ selected.node.name }}</strong>
                            <span
                                class="ml-1.5 text-xs font-bold"
                                :class="getTone(selected)"
                            >{{ describeHealth(selected) }}</span>
                        </span>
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
    </section>
</template>
