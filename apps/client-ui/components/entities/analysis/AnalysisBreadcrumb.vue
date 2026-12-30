<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script setup lang="ts">
import { usePermissionCheck } from '@authup/client-web-kit';
import type { Analysis } from '@privateaim/core-kit';
import type { BreadcrumbItem } from '@vuecs/navigation';
import { VCBreadcrumb } from '@vuecs/navigation';
import { computed } from 'vue';
import { PROJECT_ANALYSES_PERMISSIONS, PROJECT_REQUESTS_PERMISSIONS } from '../../../config/project';

/**
 * Built from the RESOLVED analysis, never from url segments: the route
 * carries only the analysis id, and `analysis.projectId` is the
 * authoritative owner. That also means the trail is identical for an
 * incoming analysis, where the project belongs to another realm.
 */
const props = defineProps<{ entity: Analysis }>();

const canOpenList = usePermissionCheck({ name: PROJECT_ANALYSES_PERMISSIONS });
const canOpenRequests = usePermissionCheck({ name: PROJECT_REQUESTS_PERMISSIONS });

const items = computed<BreadcrumbItem[]>(() => {
    const { project, projectId } = props.entity;
    const base = `/projects/${projectId}`;

    let analysesPath : string | undefined;

    if (canOpenList.value) {
        analysesPath = `${base}/analyses`;
    } else if (canOpenRequests.value) {
        analysesPath = `${base}/analyses/in`;
    }

    return [
        {
            label: 'Projects',
            to: '/projects',
            icon: 'fa6-solid:diagram-project',
        },
        {
            label: project?.displayName || project?.name || 'Project',
            to: base,
        },
        {
            label: 'Analyses',
            to: analysesPath,
            icon: 'fa6-solid:microscope',
        },
        {
            label: props.entity.displayName || props.entity.name,
            current: true,
        },
    ];
});
</script>
<template>
    <VCBreadcrumb :items="items" />
</template>
