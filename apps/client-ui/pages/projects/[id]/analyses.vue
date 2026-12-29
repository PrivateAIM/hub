<!--
  - Copyright (c) 2021-2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script setup lang="ts">
import { injectStore, storeToRefs, usePermissionCheck } from '@authup/client-web-kit';
import type { Project } from '@privateaim/core-kit';
import { VCLink } from '@vuecs/link';
import { computed, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useToast } from '#imports';
import { injectProjectAnalyses } from '../../../composables/project-analyses';
import { provideProjectRequests, useProjectRequests } from '../../../composables/project-requests';
import { PROJECT_ANALYSES_PERMISSIONS, PROJECT_REQUESTS_PERMISSIONS } from '../../../config/project';

const props = defineProps<{ entity: Project }>();

const { realmId } = storeToRefs(injectStore());
const route = useRoute();
const toast = useToast();

const requests = useProjectRequests({
    projectId: props.entity.id,
    realmId: () => realmId.value,
    onError: () => {
        toast.show({ variant: 'warning', body: 'The numbers of the incoming analyses could not be loaded.' });
    },
});

provideProjectRequests(requests);

const canOpenList = usePermissionCheck({ name: PROJECT_ANALYSES_PERMISSIONS });
const canOpenRequests = usePermissionCheck({ name: PROJECT_REQUESTS_PERMISSIONS });

const { membership } = injectProjectAnalyses();

// a deleted analysis takes its requests along, without an event of their own
watch(membership, () => {
    if (canOpenRequests.value) {
        requests.load();
    }
});

const segments = computed(() => {
    const base = `/projects/${props.entity.id}/analyses`;
    const path = route.path.replace(/\/$/, '');

    return [
        {
            // A participating realm sent none of the listed analyses, so the
            // first page is not "outgoing" for it.
            label: props.entity.realmId === realmId.value ? 'Outgoing' : 'All',
            url: base,
            visible: canOpenList.value,
        },
        {
            label: 'Incoming',
            url: `${base}/in`,
            pending: requests.counts.value.pending,
            visible: canOpenRequests.value,
        },
    ].filter((segment) => segment.visible).map((segment) => ({ ...segment, active: path === segment.url }));
});
</script>
<template>
    <div class="flex flex-col gap-3">
        <nav
            aria-label="Direction"
            class="inline-flex gap-0.5 self-start rounded-md bg-bg-muted p-0.5 text-sm font-bold"
        >
            <VCLink
                v-for="segment in segments"
                :key="segment.url"
                :to="segment.url"
                :aria-current="segment.active ? 'page' : undefined"
                class="inline-flex h-8 items-center gap-1.5 rounded px-3"
                :class="segment.active ? 'bg-bg-elevated text-fg shadow-sm' : 'text-fg-muted hover:text-fg'"
            >
                {{ segment.label }}
                <span
                    v-if="segment.pending"
                    class="rounded-full bg-primary-600 px-1.5 text-[0.7rem] leading-4 text-black"
                    :title="`${segment.pending} waiting for a decision`"
                >{{ segment.pending }}</span>
            </VCLink>
        </nav>

        <NuxtPage :entity="entity" />
    </div>
</template>
