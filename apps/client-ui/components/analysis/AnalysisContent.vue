<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import { usePermissionCheck } from '@authup/client-web-kit';
import { toCheckRealm } from '@privateaim/client-vue';
import type { Analysis } from '@privateaim/core-kit';
import { PermissionName } from '@privateaim/kit';
import type { NavigationItem } from '@vuecs/navigation';
import type { PropType } from 'vue';
import { computed, defineComponent } from 'vue';

/**
 * The tabs and subpages of a loaded analysis. Apart from the page, because the
 * permission check needs the analysis' realm: created before the page's load,
 * it would keep the verdict for a realm not known yet.
 */
export default defineComponent({
    props: {
        entity: {
            type: Object as PropType<Analysis>,
            required: true,
        },
    },
    emits: ['updated', 'failed'],
    setup(props, { emit }) {
        // Writes need ANALYSIS_UPDATE reaching the analysis' realm, as the server
        // checks: a participating realm reads the analysis, it does not edit it.
        const canEdit = usePermissionCheck(() => ({
            name: PermissionName.ANALYSIS_UPDATE,
            realm: toCheckRealm(props.entity.realmId),
        }));

        const tabs = computed<NavigationItem[]>(() => {
            const base = `/analyses/${props.entity.id}`;

            // No back arrow: the breadcrumb's "Analyses" crumb points at the
            // same place, and two back affordances on one page is one too many.
            const items: NavigationItem[] = [
                {
                    name: 'Overview',
                    icon: 'fa6-solid:bars',
                    url: base,
                },
                {
                    name: 'Nodes',
                    icon: 'fa6-solid:city',
                    url: `${base}/nodes`,
                },
                {
                    name: 'Code',
                    icon: 'fa6-solid:code',
                    url: `${base}/code-files`,
                },
                {
                    name: 'Image',
                    icon: 'fa6-solid:compact-disc',
                    url: `${base}/image`,
                },
                {
                    name: 'Results',
                    icon: 'fa6-solid:chart-bar',
                    url: `${base}/result-files`,
                },
                {
                    name: 'Events',
                    icon: 'fa6-solid:clock-rotate-left',
                    url: `${base}/events`,
                },
            ];

            if (canEdit.value) {
                items.push({
                    name: 'Settings',
                    icon: 'fa6-solid:gear',
                    url: `${base}/settings`,
                });
            }

            return items;
        });

        return {
            canEdit,
            tabs,
            handleUpdated: (entity: Partial<Analysis>) => emit('updated', entity),
            handleFailed: (error: Error) => emit('failed', error),
        };
    },
});
</script>
<template>
    <div>
        <div class="flex-wrap flex-row flex items-center">
            <VCNavItems
                :data="tabs"
                variant="pills"
            />
        </div>

        <div class="flex flex-col gap-1">
            <hr>

            <div>
                <NuxtPage
                    :entity="entity"
                    :writable="canEdit"
                    @updated="handleUpdated"
                    @failed="handleFailed"
                />
            </div>
        </div>
    </div>
</template>
