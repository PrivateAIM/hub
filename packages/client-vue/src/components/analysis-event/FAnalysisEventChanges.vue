<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import type { AnalysisEvent } from '@privateaim/core-kit';
import { ANALYSIS_EVENT_DIFF_KEYS } from '@privateaim/core-kit';
import type { PropType } from 'vue';
import { computed, defineComponent } from 'vue';

const LABELS: Record<typeof ANALYSIS_EVENT_DIFF_KEYS[number], string> = {
    approvalStatus: 'Approval',
    buildStatus: 'Build',
    distributionStatus: 'Distribution',
    executionStatus: 'Execution',
};

function format(value: unknown): string {
    if (value === null || typeof value === 'undefined' || value === '') {
        return '-';
    }

    return String(value);
}

/**
 * The status changes an analysis event carries (approval, build,
 * distribution, execution), one line each.
 */
export default defineComponent({
    props: {
        entity: {
            type: Object as PropType<AnalysisEvent>,
            required: true,
        },
    },
    setup(props) {
        const changes = computed(() => {
            const diff = props.entity.data?.diff;

            if (!diff) {
                return [];
            }

            return ANALYSIS_EVENT_DIFF_KEYS
                .filter((key) => typeof diff[key] !== 'undefined')
                .map((key) => ({
                    key,
                    label: LABELS[key],
                    previous: format(diff[key]?.previous),
                    next: format(diff[key]?.next),
                }));
        });

        return { changes };
    },
});
</script>
<template>
    <div class="flex flex-col gap-0.5">
        <template v-if="changes.length > 0">
            <div
                v-for="change in changes"
                :key="change.key"
                :data-analysis-event-change="change.key"
            >
                <strong>{{ change.label }}</strong>:
                {{ change.previous }} &rarr; {{ change.next }}
            </div>
        </template>
        <template v-else>
            <slot name="fallback">
                -
            </slot>
        </template>
    </div>
</template>
