<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script setup lang="ts">
import type { Project } from '@privateaim/core-kit';
import { VCLink } from '@vuecs/link';
import { useProjectManageCheck } from '../../composables/project-manage';

const props = defineProps<{ entity: Project }>();

const canManage = useProjectManageCheck(() => props.entity);
</script>
<template>
    <VCLink
        v-if="canManage"
        :to="`/projects/${entity.id}/nodes`"
        class="text-sm font-bold text-primary-600 hover:underline"
    >
        Manage nodes <span aria-hidden="true">→</span>
    </VCLink>
</template>
