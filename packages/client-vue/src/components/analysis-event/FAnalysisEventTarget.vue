<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import type { AnalysisEvent } from '@privateaim/core-kit';
import type { PropType } from 'vue';
import { computed, defineComponent } from 'vue';

/**
 * What an analysis event is about: the node of an analysis-node event, the
 * bucket type of a bucket or bucket-file event. Renders nothing when the
 * event names neither (the analysis itself, or a removed record).
 */
export default defineComponent({
    props: {
        entity: {
            type: Object as PropType<AnalysisEvent>,
            required: true,
        },
    },
    setup(props) {
        const label = computed(() => {
            const { target } = props.entity;

            if (!target) {
                return undefined;
            }

            if (target.nodeName) {
                return target.nodeName;
            }

            return target.bucketType ? `${target.bucketType} bucket` : undefined;
        });

        return { label };
    },
});
</script>
<template>
    <span
        v-if="label"
        class="text-muted"
        data-analysis-event-target
    >({{ label }})</span>
</template>
