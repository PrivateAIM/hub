<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import { getManyAll } from '@privateaim/core-http-kit';
import type { Project, ProjectNode } from '@privateaim/core-kit';
import type { PropType, Ref } from 'vue';
import {
    computed,
    defineComponent,
    onMounted,
    ref,
    watch,
} from 'vue';
import { injectCoreHTTPClient } from '../../core';
import FNodeAvatar from '../node/FNodeAvatar.vue';
import type { NodeAvatarStatus } from '../node/types';
import { toProjectNodeApprovalState } from '../project-node/helpers';

const ORDER: NodeAvatarStatus[] = ['rejected', 'pending', 'approved'];

/**
 * A project's nodes as overlapping avatars, the ones needing attention
 * (rejected, then pending) first, followed by `approved/total` and the
 * pending and rejected counts.
 */
export default defineComponent({
    components: { FNodeAvatar },
    props: {
        entity: {
            type: Object as PropType<Project>,
            required: true,
        },
        limit: {
            type: Number,
            default: 3,
        },
    },
    setup(props) {
        const client = injectCoreHTTPClient();

        const items : Ref<ProjectNode[]> = ref([]);
        const failed = ref(false);

        const load = async () => {
            failed.value = false;

            try {
                // exhaustively paginated: one page would misstate the counts
                // of a larger project.
                items.value = await getManyAll((pagination) => client.projectNode.getMany({
                    filters: { projectId: props.entity.id },
                    relations: { node: true },
                    pagination,
                }));
            } catch {
                failed.value = true;
            }
        };

        // The counter says whether there is anything to fetch, so a
        // project without nodes costs no request.
        const refresh = () => {
            items.value = [];

            if (props.entity.nodes > 0) {
                load();
            } else {
                failed.value = false;
            }
        };

        onMounted(refresh);

        // A table reuses a row's cells when its rows are re-ordered: the
        // same instance then shows another project.
        watch(() => props.entity.id, refresh);

        const nodes = computed(() => items.value
            .map((item) => ({
                id: item.id,
                name: item.node?.name ?? item.nodeId,
                status: toProjectNodeApprovalState(item.approvalStatus),
            }))
            .sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status)));

        const shown = computed(() => nodes.value.slice(0, props.limit));
        const hidden = computed(() => Math.max(0, nodes.value.length - props.limit));

        const counts = computed(() => {
            const output: Record<NodeAvatarStatus, number> = {
                approved: 0,
                pending: 0,
                rejected: 0,
            };

            for (const node of nodes.value) {
                output[node.status]++;
            }

            return output;
        });

        return {
            counts,
            failed,
            hidden,
            load,
            nodes,
            shown,
        };
    },
});
</script>
<template>
    <div class="flex min-w-0 items-center gap-2 text-xs">
        <template v-if="entity.nodes === 0">
            <span class="font-bold text-error-700 dark:text-error-300">No nodes</span>
        </template>
        <template v-else-if="failed">
            <span class="text-fg-muted">status unavailable</span>
            <button
                type="button"
                class="cursor-pointer rounded border border-border bg-transparent px-1.5 font-bold text-fg-muted
                       hover:border-primary-600 hover:text-primary-600"
                @click.prevent="load"
            >
                retry
            </button>
        </template>
        <template v-else-if="nodes.length > 0">
            <span class="flex flex-none -space-x-1.5">
                <FNodeAvatar
                    v-for="node in shown"
                    :key="node.id"
                    :name="node.name"
                    :status="node.status"
                />
                <FNodeAvatar
                    v-if="hidden > 0"
                    :name="`${hidden} more ${hidden === 1 ? 'node' : 'nodes'}`"
                    :text="`+${hidden}`"
                />
            </span>
            <span class="whitespace-nowrap tabular-nums text-fg-muted">
                {{ counts.approved }}/{{ nodes.length }}
                <template v-if="counts.pending > 0">
                    · <b class="text-warning-700 dark:text-warning-300">{{ counts.pending }} pending</b>
                </template>
                <template v-if="counts.rejected > 0">
                    · <b class="text-error-700 dark:text-error-300">{{ counts.rejected }} rejected</b>
                </template>
            </span>
        </template>
        <template v-else>
            <span class="tabular-nums text-fg-muted">{{ entity.nodes }} nodes</span>
        </template>
    </div>
</template>
