<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script setup lang="ts">
import type { DashboardCard } from '../../composables/dashboard/types';
import type { StatsSegment } from './types';

/** One entity: its total, what the time range added, and its states. */
defineProps<{
    label: string,
    card: DashboardCard<string>,
    /** The time range, e.g. `30 days`. */
    windowLabel: string,
    /** Without them the card shows the numbers alone. */
    segments?: StatsSegment[],
}>();

const numberFormat = new Intl.NumberFormat('en');
</script>
<template>
    <section class="min-w-0 rounded-md border border-border bg-bg-elevated px-4 py-3.5">
        <h2 class="truncate text-sm font-normal text-fg-muted">
            {{ label }}
        </h2>
        <p class="flex flex-wrap items-baseline gap-x-2">
            <span
                class="font-[Asap,sans-serif] text-3xl font-bold tabular-nums"
            >{{ card.total === undefined ? '–' : numberFormat.format(card.total) }}</span>
            <span
                v-if="card.created !== undefined"
                class="whitespace-nowrap text-xs text-fg-muted"
            >+{{ numberFormat.format(card.created) }} in {{ windowLabel }}</span>
        </p>

        <div
            v-if="segments"
            aria-hidden="true"
            class="mb-2 mt-2.5 flex h-2 gap-0.5"
        >
            <template
                v-for="segment in segments"
                :key="segment.key"
            >
                <span
                    v-if="segment.value"
                    class="min-w-[3px] rounded-sm"
                    :style="{ backgroundColor: segment.color, flex: `${segment.value} 0 0` }"
                />
            </template>
            <span
                v-if="segments.every((segment) => !segment.value)"
                class="flex-1 rounded-sm bg-(--dashboard-line)"
            />
        </div>
        <dl
            v-if="segments"
            class="flex flex-col gap-0.5 text-xs"
        >
            <div
                v-for="segment in segments"
                :key="segment.key"
                class="flex items-center gap-1.5"
            >
                <span
                    aria-hidden="true"
                    class="h-2 w-2 flex-none rounded-sm"
                    :style="{ backgroundColor: segment.color }"
                />
                <dt class="flex-1 truncate font-normal text-fg-muted">
                    {{ segment.label }}
                </dt>
                <dd class="font-bold tabular-nums">
                    {{ segment.value === undefined ? '–' : numberFormat.format(segment.value) }}
                </dd>
            </div>
        </dl>
    </section>
</template>
