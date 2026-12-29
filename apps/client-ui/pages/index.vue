<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script setup lang="ts">
import { injectStore, storeToRefs } from '@authup/client-web-kit';
import { injectCoreHTTPClient } from '@privateaim/client-vue';
import { VCFormRadio, VCFormRadioGroup } from '@vuecs/forms';
import { VCLink } from '@vuecs/link';
import {
    computed,
    defineAsyncComponent,
    nextTick,
    ref,
} from 'vue';
import { definePageMeta } from '#imports';
import AnalysisList from '../components/dashboard/AnalysisList.vue';
import EntityStatsCard from '../components/dashboard/EntityStatsCard.vue';
import { DASHBOARD_WINDOWS } from '../components/dashboard/helpers';
import LiveNetwork from '../components/dashboard/LiveNetwork.vue';
import NodeHealth from '../components/dashboard/NodeHealth.vue';
import { ANALYSIS_STATES, STATE_TOKEN } from '../components/dashboard/theme';
import type { AnalysisListView, DashboardWindow, StatsSegment } from '../components/dashboard/types';
import { createFailureReporter, useVisibleRefresh } from '../composables/dashboard-read';
import { useDashboardStats } from '../composables/dashboard-stats';
import { useNodeHealth } from '../composables/node-health';
import { useToast } from '../composables/toast';
import { LayoutKey, LayoutNavigationID } from '../config/layout';

definePageMeta({
    [LayoutKey.REQUIRED_LOGGED_IN]: true,
    [LayoutKey.NAVIGATION_ID]: LayoutNavigationID.DEFAULT,
});

// apart from the page, so only the dashboard loads the chart library
const AnalysisChart = defineAsyncComponent(() => import('../components/dashboard/AnalysisChart.vue'));

const REFRESH_INTERVAL = 60_000;

const { realmId } = storeToRefs(injectStore());
const client = injectCoreHTTPClient();
const toast = useToast();

const reporter = createFailureReporter(() => {
    toast.show({ variant: 'warning', body: 'Some of the numbers could not be loaded, so they may be missing or outdated.' });
});

const window = ref<DashboardWindow>('30d');
const windowLabel = computed(() => DASHBOARD_WINDOWS[window.value].label);

const listView = ref<AnalysisListView>('progress');

const stats = useDashboardStats({
    client,
    listView,
    realmId,
    reporter,
    window,
});
const {
    analyses, 
    analysesBusy, 
    cards, 
    forbidden, 
    volume, 
} = stats;

const health = useNodeHealth({
    client, 
    realmId, 
    reporter, 
});
const {
    network, 
    nodes, 
    remaining, 
    selected, 
    total: nodesTotal, 
} = health;

useVisibleRefresh(() => Promise.all([stats.load(), health.load()]), REFRESH_INTERVAL);

const PROJECT_SEGMENTS = [
    {
        key: 'active', 
        label: 'With analyses', 
        color: 'var(--dashboard-success)', 
    },
    {
        key: 'idle', 
        label: 'No analyses yet', 
        color: 'var(--dashboard-idle)', 
    },
    {
        key: 'nodeless', 
        label: 'No nodes yet', 
        color: 'var(--dashboard-error)', 
    },
];

const NODE_SEGMENTS = [
    {
        key: 'online', 
        label: 'Online', 
        color: 'var(--dashboard-success)', 
    },
    {
        key: 'offline', 
        label: 'Offline', 
        color: 'var(--dashboard-error)', 
    },
];

const APPROVAL_SEGMENTS = [
    {
        key: 'approved', 
        label: 'Approved', 
        color: 'var(--dashboard-success)', 
    },
    {
        key: 'pending', 
        label: 'Pending', 
        color: 'var(--dashboard-idle)', 
    },
    {
        key: 'rejected', 
        label: 'Rejected', 
        color: 'var(--dashboard-error)', 
    },
];

const buildSegments = (
    segments: Omit<StatsSegment, 'value'>[],
    values: Record<string, number> = {},
) : StatsSegment[] => segments.map((segment) => ({ ...segment, value: values[segment.key] ?? 0 }));

// each entity next to its approvals
const visibleCards = computed(() => [
    {
        key: 'projects',
        label: 'Projects',
        card: cards.projects.value,
        segments: buildSegments(PROJECT_SEGMENTS, cards.projects.value.values),
    },
    {
        key: 'projectNodes',
        label: 'Project approvals',
        card: cards.projectNodes.value,
        segments: buildSegments(APPROVAL_SEGMENTS, cards.projectNodes.value.values),
    },
    {
        key: 'analyses',
        label: 'Analyses',
        card: cards.analyses.value,
        segments: buildSegments(
            ANALYSIS_STATES.map((state) => ({ ...state, color: `var(${STATE_TOKEN[state.key]})` })),
            cards.analyses.value.values,
        ),
    },
    {
        key: 'analysisNodes',
        label: 'Analysis approvals',
        card: cards.analysisNodes.value,
        segments: buildSegments(APPROVAL_SEGMENTS, cards.analysisNodes.value.values),
    },
    {
        key: 'nodes',
        label: 'Nodes',
        card: cards.nodes.value,
        segments: buildSegments(NODE_SEGMENTS, cards.nodes.value.values),
    },
].filter((entry) => !entry.card.forbidden));

const healthSection = ref<HTMLElement | null>(null);

// the network stands apart from the components it opens
const selectFromNetwork = async (id: string) => {
    health.select(id);

    await nextTick();

    healthSection.value?.querySelector('[data-node-detail]')?.scrollIntoView({ block: 'nearest' });
};

const CARD_CLASS = 'min-w-0 rounded-md border border-border bg-bg-elevated';
</script>
<template>
    <div class="flex flex-col gap-4">
        <div class="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
            <div class="min-w-0">
                <h1 class="title no-border mb-0">
                    Dashboard
                </h1>
                <p class="mt-1 text-sm text-fg-muted">
                    What runs in this realm and how the nodes are doing.
                </p>
            </div>
            <VCFormRadioGroup
                v-if="!forbidden"
                v-model="window"
                segmented
                :theme-variant="{ size: 'sm' }"
                aria-label="Time range"
            >
                <VCFormRadio
                    v-for="(entry, key) in DASHBOARD_WINDOWS"
                    :key="key"
                    :value="key"
                    :label-content="entry.label"
                />
            </VCFormRadioGroup>
        </div>

        <section
            v-if="forbidden"
            :class="CARD_CLASS"
            class="px-4 py-6"
        >
            <h2 class="text-lg">
                Welcome to the FLAME Hub
            </h2>
            <p class="mt-1 text-sm text-fg-muted">
                Your account may not read any numbers yet.
                <VCLink
                    to="/projects"
                    class="font-bold text-primary-600 hover:underline"
                >
                    Go to the projects <span aria-hidden="true">→</span>
                </VCLink>
            </p>
        </section>

        <template v-else>
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(11rem,1fr))]">
                <EntityStatsCard
                    v-for="entry in visibleCards"
                    :key="entry.key"
                    :label="entry.label"
                    :card="entry.card"
                    :window-label="windowLabel"
                    :segments="entry.segments"
                    class="sm:max-lg:last:odd:col-span-2"
                />
            </div>

            <div class="flex flex-col gap-4 xl:flex-row">
                <section
                    v-if="!cards.analyses.value.forbidden"
                    :class="CARD_CLASS"
                    class="flex flex-col xl:flex-[1.5_1_0]"
                >
                    <div class="px-4 pb-2 pt-3">
                        <h2 class="text-base">
                            Analyses created per {{ window === '24h' ? 'hour' : 'day' }}
                        </h2>
                        <p class="text-xs text-fg-muted">
                            Coloured by the state they have today
                        </p>
                    </div>
                    <div class="flex min-h-80 flex-1 flex-col px-4 pb-4">
                        <div class="relative flex-1">
                            <AnalysisChart
                                v-if="volume"
                                :volume="volume"
                            />
                        </div>
                    </div>
                </section>

                <section
                    v-if="!health.forbidden.value"
                    :class="CARD_CLASS"
                    class="xl:flex-[1_1_0]"
                >
                    <div class="px-4 pb-2 pt-3">
                        <h2 class="text-base">
                            Live network
                        </h2>
                        <p class="text-xs text-fg-muted">
                            Dots travel to nodes that run an analysis now
                        </p>
                    </div>
                    <div class="min-h-[26rem] px-4 pb-4">
                        <LiveNetwork
                            v-if="nodesTotal !== undefined"
                            :layout="network"
                            :selected="selected?.node.id"
                            @select="selectFromNetwork"
                        />
                    </div>
                </section>
            </div>

            <div class="flex flex-col gap-4 xl:flex-row xl:items-start">
                <section
                    v-if="!health.forbidden.value"
                    id="node-health"
                    ref="healthSection"
                    :class="CARD_CLASS"
                    class="min-h-60 scroll-mt-4 px-4 pb-4 xl:shrink xl:grow xl:basis-5/12"
                >
                    <NodeHealth
                        :nodes="nodes"
                        :total="nodesTotal"
                        :online="cards.nodes.value.values?.online"
                        :selected="selected"
                        :remaining="remaining"
                        :busy="health.busy.value"
                        @more="health.loadMore"
                        @select="health.select"
                    />
                </section>

                <section
                    v-if="!cards.analyses.value.forbidden"
                    :class="CARD_CLASS"
                    class="xl:shrink xl:grow xl:basis-7/12"
                >
                    <div class="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
                        <h2 class="text-base">
                            Analyses
                        </h2>
                        <VCFormRadioGroup
                            v-model="listView"
                            segmented
                            :theme-variant="{ size: 'sm' }"
                            aria-label="Analyses shown"
                        >
                            <VCFormRadio
                                value="progress"
                                label-content="In progress"
                            />
                            <VCFormRadio
                                value="latest"
                                label-content="Latest"
                            />
                        </VCFormRadioGroup>
                    </div>
                    <div class="overflow-x-auto border-t border-border">
                        <AnalysisList
                            :data="analyses"
                            :view="listView"
                            :busy="analysesBusy"
                        />
                    </div>
                </section>
            </div>
        </template>
    </div>
</template>
