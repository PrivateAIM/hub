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
    /**
     * Makes each card a button; the key of the pressed one. The total has the
     * empty key, as a filter has no value then.
     */
    selected?: string,
}>();

/** The empty key also by a second click on the pressed card. */
defineEmits<{ select: [key: string] }>();

const buildThemeClass = (card: ProjectStatsCard) => (card.tone && card.value ?
    { value: extend(TONE_CLASS[card.tone]) } :
    undefined);
</script>
<template>
    <ul class="m-0 grid list-none grid-cols-2 gap-3 p-0 md:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))]">
        <template v-if="selected === undefined">
            <VCStatCard
                v-for="card in cards"
                :key="card.key"
                as="li"
                :label="card.label"
                :value="card.value"
                :theme-class="buildThemeClass(card)"
            />
        </template>
        <template v-else>
            <li
                v-for="card in cards"
                :key="card.key"
                class="grid"
            >
                <VCStatCard
                    as="button"
                    type="button"
                    class="text-left"
                    :class="{ 'border-fg! bg-bg-muted!': card.key === selected }"
                    :aria-pressed="card.key === selected"
                    :label="card.label"
                    :value="card.value"
                    :theme-class="buildThemeClass(card)"
                    :theme-variant="{ interactive: true }"
                    @click="$emit('select', card.key === selected ? '' : card.key)"
                />
            </li>
        </template>
    </ul>
</template>
