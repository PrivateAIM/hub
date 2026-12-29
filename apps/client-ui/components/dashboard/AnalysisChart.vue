<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script setup lang="ts">
import type { ChartData, ChartOptions } from 'chart.js';
import {
    BarController,
    BarElement,
    CategoryScale,
    Chart,
    Legend,
    LinearScale,
    Tooltip,
} from 'chart.js';
import { computed, ref, watch } from 'vue';
import { Bar } from 'vue-chartjs';
import { useColorMode } from '#imports';
import { DASHBOARD_WINDOWS } from './helpers';
import { ANALYSIS_STATES, STATE_TOKEN, readThemeToken } from './theme';
import type { AnalysisVolume } from './types';

/**
 * The analyses created per bucket, stacked by state. In the browser only: a
 * canvas has no server render. Its parent gives it the height.
 */
const props = defineProps<{ volume: AnalysisVolume }>();

Chart.register(BarController, BarElement, CategoryScale, Legend, LinearScale, Tooltip);
// legend and ticks take the family from here, not from the options of the chart
Chart.defaults.font.family = window.getComputedStyle(document.body).fontFamily;

const readTheme = () => ({
    grid: readThemeToken('--dashboard-line'),
    ink: readThemeToken('--vc-color-fg-muted'),
    states: ANALYSIS_STATES.map(({ key }) => readThemeToken(STATE_TOKEN[key])),
    surface: readThemeToken('--vc-color-bg-elevated'),
});

const { isDark } = useColorMode();
const theme = ref(readTheme());

// post: the class of the document carries the new mode by then
watch(isDark, () => {
    theme.value = readTheme();
}, { flush: 'post' });

const isHourly = computed(() => DASHBOARD_WINDOWS[props.volume.window].unit === 'hour');

// a day is a day in UTC, an hour is told in the time of the user
const formats = computed(() => (isHourly.value ? {
    label: new Intl.DateTimeFormat('en', {
        hour: '2-digit', 
        minute: '2-digit', 
        hourCycle: 'h23', 
    }),
    title: new Intl.DateTimeFormat('en', {
        month: 'short', 
        day: 'numeric', 
        hour: '2-digit', 
        minute: '2-digit', 
        hourCycle: 'h23',
    }),
} : {
    label: new Intl.DateTimeFormat('en', {
        month: 'short', 
        day: 'numeric', 
        timeZone: 'UTC', 
    }),
    title: new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' }),
}));

const titles = computed(() => props.volume.axis.map((bucket) => formats.value.title.format(new Date(bucket))));

const totals = computed(() => props.volume.axis.map(
    (_bucket, index) => ANALYSIS_STATES.reduce((sum, { key }) => sum + props.volume.series[key][index]!, 0),
));

const rows = computed(() => titles.value
    .map((title, index) => ({ title, index }))
    .filter(({ index }) => totals.value[index]! > 0));

const summary = computed(() => {
    const total = totals.value.reduce((sum, value) => sum + value, 0);
    const states = ANALYSIS_STATES
        .map(({ key, label }) => `${label} ${props.volume.series[key].reduce((sum, value) => sum + value, 0)}`)
        .join(', ');

    return `${total} ${total === 1 ? 'analysis' : 'analyses'} created in ${DASHBOARD_WINDOWS[props.volume.window].label}. ${states}.`;
});

const data = computed<ChartData<'bar'>>(() => ({
    labels: props.volume.axis.map((bucket) => formats.value.label.format(new Date(bucket))),
    datasets: ANALYSIS_STATES.map(({ key, label }, index) => ({
        label,
        data: props.volume.series[key],
        backgroundColor: theme.value.states[index],
        hoverBackgroundColor: theme.value.states[index],
        // the gap between the parts of a column
        borderColor: theme.value.surface,
        borderWidth: { top: 2 },
        borderSkipped: false,
        borderRadius: 2,
        maxBarThickness: 18,
    })),
}));

const options = computed<ChartOptions<'bar'>>(() => ({
    animation: false,
    interaction: { intersect: false, mode: 'index' },
    maintainAspectRatio: false,
    plugins: {
        legend: {
            align: 'start',
            labels: {
                boxHeight: 10,
                boxWidth: 10,
                color: theme.value.ink,
                padding: 16,
            },
            position: 'bottom',
        },
        tooltip: {
            callbacks: { title: ([item]) => (item ? `${titles.value[item.dataIndex]}: ${totals.value[item.dataIndex]} created` : '') },
            filter: (item) => item.parsed.y !== 0 || (totals.value[item.dataIndex] === 0 && item.datasetIndex === 0),
        },
    },
    responsive: true,
    scales: {
        x: {
            border: { color: theme.value.grid },
            grid: { display: false },
            stacked: true,
            ticks: {
                color: theme.value.ink, 
                maxRotation: 0, 
                maxTicksLimit: 8, 
            },
        },
        y: {
            beginAtZero: true,
            border: { display: false },
            grid: { color: theme.value.grid },
            stacked: true,
            ticks: {
                color: theme.value.ink, 
                maxTicksLimit: 6, 
                precision: 0, 
            },
        },
    },
}));
</script>
<template>
    <div class="absolute inset-0">
        <Bar
            :data="data"
            :options="options"
            :aria-label="summary"
        />
        <div class="sr-only">
            <table>
                <caption>{{ summary }}</caption>
                <thead>
                    <tr>
                        <th scope="col">
                            {{ isHourly ? 'Hour' : 'Day' }}
                        </th>
                        <th
                            v-for="state in ANALYSIS_STATES"
                            :key="state.key"
                            scope="col"
                        >
                            {{ state.label }}
                        </th>
                    </tr>
                </thead>
                <tbody>
                    <tr
                        v-for="row in rows"
                        :key="row.index"
                    >
                        <th scope="row">
                            {{ row.title }}
                        </th>
                        <td
                            v-for="state in ANALYSIS_STATES"
                            :key="state.key"
                        >
                            {{ volume.series[state.key][row.index] }}
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>
</template>
