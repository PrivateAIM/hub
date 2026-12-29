<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script setup lang="ts">
import { TONE_CLASS } from './helpers';
import type { ProjectTile } from './types';

defineProps<{
    tiles: ProjectTile[],
}>();
</script>
<template>
    <dl class="grid grid-cols-2 gap-3 md:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))]">
        <div
            v-for="tile in tiles"
            :key="tile.key"
            class="min-w-0 rounded-md border border-border bg-bg-elevated px-3.5 py-3"
        >
            <dt class="truncate text-sm text-fg-muted">
                {{ tile.label }}
            </dt>
            <dd
                class="mt-1 font-[Asap,sans-serif] text-[1.625rem] font-bold leading-tight tabular-nums"
                :class="tile.tone && tile.value ? TONE_CLASS[tile.tone] : ''"
            >
                {{ tile.value ?? '–' }}
            </dd>
        </div>
    </dl>
</template>
