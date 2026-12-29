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
import type { ProjectTile } from './types';

defineProps<{
    tiles: ProjectTile[],
}>();
</script>
<template>
    <ul class="m-0 grid list-none grid-cols-2 gap-3 p-0 md:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))]">
        <VCStatCard
            v-for="tile in tiles"
            :key="tile.key"
            as="li"
            :label="tile.label"
            :value="tile.value"
            :theme-class="tile.tone && tile.value ? { value: extend(TONE_CLASS[tile.tone]) } : undefined"
        />
    </ul>
</template>
