<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import type { PropType } from 'vue';
import { computed, defineComponent } from 'vue';
import type { NodeAvatarStatus } from './types';

/**
 * A node as a small circle with its initials; the ring tells its approval
 * state apart by colour AND line style (solid approved, dashed pending,
 * solid red rejected), so the state does not rest on hue alone.
 */
export default defineComponent({
    props: {
        name: {
            type: String,
            required: true,
        },
        status: {
            type: String as PropType<NodeAvatarStatus>,
            default: undefined,
        },
        /**
         * Shown in place of the initials (e.g. `+2` for nodes not shown).
         */
        text: {
            type: String,
            default: undefined,
        },
    },
    setup(props) {
        const initials = computed(() => {
            if (props.text) {
                return props.text;
            }

            const base = props.name
                .replace(/^node[-_]?/i, '')
                .replace(/[^a-z0-9]/gi, '');

            // `node4` keeps a letter (a lone digit reads as a count);
            // `node20` keeps its two digits, which fill the circle.
            if (/^\d$/.test(base)) {
                return `N${base}`;
            }

            if (/^\d+$/.test(base)) {
                return base.slice(-2);
            }

            return base.slice(0, 2).toUpperCase() || '?';
        });

        const label = computed(() => (props.status ? `${props.name}, ${props.status}` : props.name));

        return { initials, label };
    },
});
</script>
<template>
    <span
        data-node-avatar
        role="img"
        :aria-label="label"
        :title="label"
        class="inline-flex h-6 w-6 flex-none items-center justify-center rounded-full border-2 bg-bg-muted font-mono
               text-[0.58rem] font-bold text-fg ring-2 ring-bg-elevated"
        :class="{
            'border-status-success': status === 'approved',
            'border-dashed border-status-waiting': status === 'pending',
            'border-status-error': status === 'rejected',
            'border-border text-fg-muted': !status,
        }"
    >{{ initials }}</span>
</template>
