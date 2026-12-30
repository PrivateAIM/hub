<!--
  - Copyright (c) 2021-2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import { injectStore, usePermissionCheck } from '@authup/client-web-kit';
import type {
    Project,
    ProjectNode,
} from '@privateaim/core-kit';
import {
    DomainType,
} from '@privateaim/core-kit';
import { createEntityManager, injectCoreHTTPClient } from '@privateaim/client-vue';
import type { BreadcrumbItem } from '@vuecs/navigation';
import { VCBreadcrumb } from '@vuecs/navigation';
import type { Ref } from 'vue';
import {
    computed,
    defineComponent,
    onBeforeUnmount,
    ref,
} from 'vue';
import {
    definePageMeta,
    useToast,
} from '#imports';
import {
    createError,
    navigateTo,
    useRoute,
} from '#app';
import ProjectHeader from '../../components/entities/project/ProjectHeader.vue';
import { provideProjectAnalyses, useProjectAnalyses } from '../../composables/entities/project/analyses';
import { useProjectNodeAdd } from '../../composables/entities/project-node/add';
import { provideProjectNodes, useProjectNodes } from '../../composables/entities/project/nodes';
import { LayoutKey, LayoutNavigationID } from '../../config/layout';
import { PROJECT_ANALYSES_PERMISSIONS, PROJECT_REQUESTS_PERMISSIONS } from '../../config/project';

export default defineComponent({
    components: {
        ProjectHeader,
        VCBreadcrumb,
    },
    async setup() {
        definePageMeta({
            [LayoutKey.REQUIRED_LOGGED_IN]: true,
            [LayoutKey.NAVIGATION_ID]: LayoutNavigationID.DEFAULT,
        });

        const toast = useToast();
        const route = useRoute('projects-id');
        const store = injectStore();
        const api = injectCoreHTTPClient();

        const projectId = route.params.id as string;

        const manager = createEntityManager<`${DomainType.PROJECT}`, Project>({
            type: DomainType.PROJECT,
            props: { entityId: projectId },
            onFailed(e) {
                if (toast) {
                    toast.show({ variant: 'warning', body: e.message });
                }
            },
            onDeleted() {
                return navigateTo('/projects');
            },
        });

        const projectNode : Ref<ProjectNode | null> = ref(null);

        // todo: maybe ref of store.realmId
        const isProjectOwner = computed(() => !!manager.data.value && store.realmId === manager.data.value.realmId);

        const isNodeAuthority = computed(() => !!projectNode.value);

        // everything that needs the instance stands before the first await
        const analyses = useProjectAnalyses({
            projectId,
            realmId: () => manager.data.value?.realmId,
            stored: () => manager.data.value?.analyses,
            onError: () => {
                toast.show({ variant: 'warning', body: 'Not all numbers of the project could be loaded.' });
            },
        });

        const nodes = useProjectNodes({
            projectId,
            owner: () => isProjectOwner.value,
            stored: () => manager.data.value?.nodes,
            onError: () => {
                toast.show({ variant: 'warning', body: 'The number of nodes could not be loaded.' });
            },
        });

        let left = false;

        onBeforeUnmount(() => {
            left = true;
        });

        // here, not in the dialog: it goes on while the user opens another tab
        const nodeAdd = useProjectNodeAdd({
            client: api,
            projectId,
            onFinished: () => {
                if (!left) {
                    // also for the list of whichever tab is open by now
                    void nodes.refreshNow();
                } else if (nodeAdd.messages.value.length > 0) {
                    toast.show({
                        variant: 'warning',
                        title: 'Not every node was added',
                        body: nodeAdd.messages.value.join(' '),
                    });
                }
            },
        });

        const isMember = computed(() => isProjectOwner.value || isNodeAuthority.value);
        const mayOpenList = usePermissionCheck({ name: PROJECT_ANALYSES_PERMISSIONS });
        const mayOpenRequests = usePermissionCheck({ name: PROJECT_REQUESTS_PERMISSIONS });
        const canOpenList = computed(() => isMember.value && mayOpenList.value);
        const canOpenRequests = computed(() => isMember.value && mayOpenRequests.value);

        // somebody who only decides on requests starts with these
        const analysesPath = computed(() => {
            if (canOpenList.value) {
                return 'analyses';
            }

            return canOpenRequests.value ? 'analyses/in' : undefined;
        });

        provideProjectAnalyses({ ...analyses, canOpenList });
        provideProjectNodes({ ...nodes, add: nodeAdd });

        await manager.resolve();

        if (!manager.data.value) {
            await navigateTo({ path: '/projects' });

            throw createError({});
        }

        if (manager.data.value.realmId !== store.realmId) {
            const response = await api.projectNode.getMany({
                filters: {
                    projectId: manager.data.value.id,
                    nodeRealmId: store.realmId,
                },
            });

            const data = response.data.pop();

            if (data) {
                projectNode.value = data;
            }
        }

        const backLink = computed(() => {
            if (typeof route.query.refPath === 'string') {
                return route.query.refPath;
            }

            return '/projects';
        });

        /**
         * Named from the RESOLVED project, not from url segments. The
         * sub-view crumb is derived from the route because those ARE the
         * page's own sections.
         *
         * This does not replace the back arrow below: the arrow honours
         * `refPath` and returns you to wherever you came from (Incoming, say),
         * which is a history affordance a hierarchical trail cannot express.
         */
        const breadcrumbItems = computed<BreadcrumbItem[]>(() => {
            const project = manager.data.value;

            if (!project) {
                return [];
            }

            const items: BreadcrumbItem[] = [
                {
                    label: 'Projects',
                    to: '/projects',
                    icon: 'fa6-solid:diagram-project',
                },
                {
                    label: project.displayName || project.name,
                    to: `/projects/${project.id}`,
                },
            ];

            const base = `/projects/${project.id}`;
            const sections = [
                {
                    url: `${base}/analyses`,
                    to: analysesPath.value && `${base}/${analysesPath.value}`,
                    label: 'Analyses',
                    icon: 'fa6-solid:microscope',
                },
                {
                    url: `${base}/analyses/in`,
                    label: 'Incoming',
                    icon: 'fa6-solid:file-import',
                },
                {
                    url: `${base}/analyses/add`,
                    label: 'Add',
                    icon: 'fa6-solid:plus',
                },
                {
                    url: `${base}/nodes`,
                    label: 'Nodes',
                    icon: 'fa6-solid:hospital',
                },
                {
                    url: `${base}/settings`,
                    label: 'Settings',
                    icon: 'fa6-solid:gear',
                },
            ];

            // `/analyses/in` also needs its `/analyses` ancestor, so collect
            // every section the current path sits under, shortest url first.
            const matched = sections
                .filter((s) => route.path === s.url || route.path.startsWith(`${s.url}/`))
                .sort((a, b) => a.url.length - b.url.length);

            for (const section of matched) {
                items.push({
                    label: section.label,
                    to: 'to' in section ? section.to : section.url,
                    icon: section.icon,
                });
            }

            return items;
        });

        // The user's own save; a change made elsewhere arrives in the manager.
        const handleUpdated = (data: Project) => {
            manager.updated(data);
            toast.show({ variant: 'success', body: 'The project was successfully updated.' });
        };

        const handleDeleted = async () => {
            manager.deleted();
        };

        return {
            analysesPath,
            breadcrumbItems,
            entity: manager.data.value,
            backLink,
            analysisCounts: analyses.counts,
            nodeCounts: nodes.counts,
            isProjectOwner,
            handleDeleted,
            handleUpdated,
        };
    },
});
</script>
<template>
    <div>
        <VCBreadcrumb
            :items="breadcrumbItems"
        />

        <ProjectHeader
            :entity="entity"
            :owner="isProjectOwner"
            :analyses-path="analysesPath"
            :analyses="analysisCounts.analyses"
            :nodes="nodeCounts.nodes"
            :back-link="backLink"
        />

        <NuxtPage
            :entity="entity"
            @deleted="handleDeleted"
            @updated="handleUpdated"
        />
    </div>
</template>
