<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script setup lang="ts">
import { TONE_CLASS } from './helpers';
import type { ProjectStatsCard } from './types';

defineProps<{
    cards: ProjectStatsCard[],
}>();
</script>
<template>
    <dl class="grid grid-cols-2 gap-3 md:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))]">
        <div
            v-for="card in cards"
            :key="card.key"
            class="min-w-0 rounded-md border border-border bg-bg-elevated px-3.5 py-3"
        >
            <dt class="truncate text-sm text-fg-muted">
                {{ card.label }}
            </dt>
            <dd
                class="mt-1 font-[Asap,sans-serif] text-[1.625rem] font-bold leading-tight tabular-nums"
                :class="card.tone && card.value ? TONE_CLASS[card.tone] : ''"
            >
                {{ card.value ?? '–' }}
            </dd>
        </div>
    </dl>
</template>
