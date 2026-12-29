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
import { computed, ref } from 'vue';
import { definePageMeta } from '#imports';
import AnalysisList from '../components/dashboard/AnalysisList.vue';
import EntityStatsCard from '../components/dashboard/EntityStatsCard.vue';
import { DASHBOARD_WINDOWS } from '../components/dashboard/helpers';
import type { AnalysisListView, DashboardWindow, StatsSegment } from '../components/dashboard/types';
import { createFailureReporter, useVisibleRefresh } from '../composables/dashboard-read';
import { useDashboardStats } from '../composables/dashboard-stats';
import { useToast } from '../composables/toast';
import { LayoutKey, LayoutNavigationID } from '../config/layout';

definePageMeta({
    [LayoutKey.REQUIRED_LOGGED_IN]: true,
    [LayoutKey.NAVIGATION_ID]: LayoutNavigationID.DEFAULT,
});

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
    analysesFailed, 
    cards, 
    forbidden, 
} = stats;

useVisibleRefresh(stats.load, REFRESH_INTERVAL);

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

const ANALYSIS_SEGMENTS = [
    {
        key: 'finished',
        label: 'Finished',
        color: 'var(--dashboard-success)',
    },
    {
        key: 'progress',
        label: 'In progress',
        color: 'var(--dashboard-active)',
    },
    {
        key: 'failed',
        label: 'Failed',
        color: 'var(--dashboard-error)',
    },
    {
        key: 'waiting',
        label: 'Waiting',
        color: 'var(--dashboard-idle)',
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
        color: 'var(--dashboard-idle)', 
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
        segments: buildSegments(ANALYSIS_SEGMENTS, cards.analyses.value.values),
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
                    What runs in this realm.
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

            <section
                v-if="!cards.analyses.value.forbidden"
                :class="CARD_CLASS"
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
                        :failed="analysesFailed"
                    />
                </div>
            </section>
        </template>
    </div>
</template>
