<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script setup lang="ts">
import { extend } from '@vuecs/core';
import { VCStatCard } from '@vuecs/elements';
import { TONE_CLASS } from './helpers';
import type { ProjectStatsCard } from './types';

defineProps<{
    cards: ProjectStatsCard[],
}>();
</script>
<template>
    <ul class="m-0 grid list-none grid-cols-2 gap-3 p-0 md:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))]">
        <VCStatCard
            v-for="card in cards"
            :key="card.key"
            as="li"
            :label="card.label"
            :value="card.value"
            :theme-class="card.tone && card.value ? { value: extend(TONE_CLASS[card.tone]) } : undefined"
        />
    </ul>
</template>
