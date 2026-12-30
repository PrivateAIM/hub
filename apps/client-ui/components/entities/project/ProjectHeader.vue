<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script setup lang="ts">
import { usePermissionCheck } from '@authup/client-web-kit';
import { FDisplayName, toCheckRealm } from '@privateaim/client-vue';
import type { Project } from '@privateaim/core-kit';
import { PermissionName } from '@privateaim/kit';
import { VCButton } from '@vuecs/button';
import { VCIcon } from '@vuecs/icon';
import { VCLink } from '@vuecs/link';
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { useProjectManageCheck } from '../../../composables/entities/project/manage';
import type { ProjectTab } from './types';

/**
 * Name, actions and tabs of a project. A component of its own, since a
 * permission check for the realm of a record needs that realm at setup.
 */
const props = defineProps<{
    entity: Project,
    /** Whether the project belongs to the realm of the user. */
    owner: boolean,
    /** The analyses page the user may open, below the project. */
    analysesPath?: string,
    /** Number of analyses, once it is known. */
    analyses?: number,
    /** Number of nodes, once it is known. */
    nodes?: number,
    backLink: string,
}>();

const route = useRoute();

const canManage = useProjectManageCheck(() => props.entity);
const canCreateAnalysis = usePermissionCheck(() => ({
    name: PermissionName.ANALYSIS_CREATE,
    realm: toCheckRealm(props.entity.realmId),
}));

const base = computed(() => `/projects/${props.entity.id}`);
const settingsUrl = computed(() => (canManage.value ? `${base.value}/settings` : undefined));

const tabs = computed<ProjectTab[]>(() => {
    const items: ProjectTab[] = [{ label: 'Overview', url: base.value }];

    if (props.analysesPath) {
        items.push({
            label: 'Analyses', 
            url: `${base.value}/${props.analysesPath}`, 
            count: props.analyses, 
        });
    }

    // whoever may read the project may read its nodes
    items.push({
        label: 'Nodes',
        url: `${base.value}/nodes`,
        count: props.nodes,
    });

    if (settingsUrl.value) {
        items.push({ label: 'Settings', url: settingsUrl.value });
    }

    return items;
});

const isActive = (tab: ProjectTab) => {
    const path = route.path.replace(/\/$/, '');

    return path === tab.url || (tab.url !== base.value && path.startsWith(`${tab.url}/`));
};
</script>
<template>
    <div class="mb-5 flex flex-col gap-3">
        <div class="flex flex-wrap items-start justify-between gap-3">
            <div class="min-w-0">
                <div class="flex flex-wrap items-baseline gap-x-3">
                    <h1 class="title no-border mb-0 min-w-0 break-words">
                        <FDisplayName
                            :name="entity.name"
                            :display-name="entity.displayName"
                        />
                    </h1>
                    <span
                        class="min-w-0 break-all font-mono text-sm text-fg-muted"
                        :title="entity.id"
                    >{{ entity.name }} · {{ entity.id.slice(0, 8) }}</span>
                </div>
                <p
                    v-if="entity.description"
                    class="mt-1 max-w-2xl break-words text-sm text-fg-muted"
                >
                    {{ entity.description }}
                </p>
            </div>
            <div class="flex flex-wrap gap-2">
                <VCButton
                    v-if="settingsUrl"
                    :as="VCLink"
                    :to="settingsUrl"
                    size="sm"
                    color="neutral"
                    variant="outline"
                >
                    Settings
                </VCButton>
                <VCButton
                    v-if="owner && canCreateAnalysis"
                    :as="VCLink"
                    :to="base + '/analyses/add'"
                    size="sm"
                >
                    <VCIcon name="fa6-solid:plus" /> New analysis
                </VCButton>
            </div>
        </div>

        <nav
            aria-label="Project"
            class="flex flex-wrap gap-x-5 border-b border-border text-sm font-bold"
        >
            <VCLink
                :to="backLink"
                aria-label="Back"
                class="inline-flex h-10 items-center text-fg-muted hover:text-fg"
            >
                <VCIcon name="fa6-solid:arrow-left" />
            </VCLink>
            <VCLink
                v-for="tab in tabs"
                :key="tab.url"
                :to="tab.url"
                :aria-current="isActive(tab) ? 'page' : undefined"
                class="inline-flex h-10 items-center gap-1.5 border-b-2"
                :class="isActive(tab) ? 'border-primary-600 text-fg' : 'border-transparent text-fg-muted hover:text-fg'"
            >
                {{ tab.label }}
                <span
                    v-if="typeof tab.count === 'number'"
                    class="rounded-full bg-bg-muted px-1.5 py-px font-mono text-[0.7rem] font-semibold text-fg-muted"
                >{{ tab.count }}</span>
            </VCLink>
        </nav>
    </div>
</template>
