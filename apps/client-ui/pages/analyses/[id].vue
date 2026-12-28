<!--
  - Copyright (c) 2021-2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import {
    DomainType,
} from '@privateaim/core-kit';
import { FDisplayName, createEntityManager } from '@privateaim/client-vue';
import type { BreadcrumbItem } from '@vuecs/navigation';
import { VCBreadcrumb } from '@vuecs/navigation';
import { VCIcon } from '@vuecs/icon';
import { isClientErrorWithStatusCode } from 'hapic';
import { computed, defineComponent } from 'vue';
import { definePageMeta, useToast } from '#imports';
import {
    createError,
    navigateTo,
    useNuxtApp,
    useRoute,
} from '#app';
import AnalysisContent from '../../components/analysis/AnalysisContent.vue';
import { LayoutKey, LayoutNavigationID } from '../../config/layout';

export default defineComponent({
    components: {
        AnalysisContent,
        FDisplayName,
        VCBreadcrumb,
        VCIcon,
    },
    async setup() {
        definePageMeta({
            [LayoutKey.REQUIRED_LOGGED_IN]: true,
            [LayoutKey.NAVIGATION_ID]: LayoutNavigationID.DEFAULT,
        });

        const nuxtApp = useNuxtApp();
        const toast = useToast();

        const manager = createEntityManager({
            type: DomainType.ANALYSIS,
            props: {
                entityId: useRoute('analyses-id').params.id as string,
                // Hydrates the project so the breadcrumb can name it without a
                // second request.
                query: { relations: { project: true } },
            },
            onFailed(e) {
                if (toast) {
                    toast.show({ variant: 'warning', body: e.message });
                }
            },
        });

        await manager.resolve();

        if (!manager.data.value) {
            if (isClientErrorWithStatusCode(manager.error.value, 404)) {
                // Analyses have no collection route of their own — they are
                // reached through their project. The entity did not resolve,
                // so its `projectId` is unknown and the project list is the
                // nearest thing that exists.
                // The await above lost the Nuxt context navigateTo() needs.
                await nuxtApp.runWithContext(() => navigateTo({ path: '/projects' }));
            }

            throw createError({});
        }

        /**
         * Built from the RESOLVED analysis, never from url segments: the route
         * carries only the analysis id, and `analysis.projectId` is the
         * authoritative owner. That also means the trail is identical for an
         * incoming analysis, where the project belongs to another realm.
         */
        const breadcrumbItems = computed<BreadcrumbItem[]>(() => {
            const analysis = manager.data.value;

            if (!analysis) {
                return [];
            }

            const { project } = analysis;

            return [
                {
                    label: 'Projects',
                    to: '/projects',
                    icon: 'fa6-solid:diagram-project',
                },
                {
                    label: project?.displayName || project?.name || 'Project',
                    to: `/projects/${analysis.projectId}`,
                },
                {
                    label: 'Analyses',
                    to: `/projects/${analysis.projectId}/analyses`,
                    icon: 'fa6-solid:microscope',
                },
                {
                    label: analysis.displayName || analysis.name,
                    current: true,
                },
            ];
        });

        return {
            breadcrumbItems,
            entity: manager.data,
            handleFailed: manager.failed,
            handleUpdated: manager.updated,
        };
    },
});
</script>
<template>
    <div>
        <VCBreadcrumb
            v-if="entity"
            :items="breadcrumbItems"
        />

        <h1 class="title no-border mb-2">
            <VCIcon name="fa6-solid:microscope" /> Analysis
            <span class="sub-title">
                <template v-if="entity">
                    <FDisplayName
                        :name="entity.name"
                        :display-name="entity.displayName"
                    />
                </template>
                <template v-else>
                    ...
                </template>
            </span>
        </h1>

        <AnalysisContent
            v-if="entity"
            :entity="entity"
            @updated="handleUpdated"
            @failed="handleFailed"
        />
        <template v-else>
            Not found...
        </template>
    </div>
</template>
