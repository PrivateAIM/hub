<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import type { Log } from '@privateaim/telemetry-kit';
import {
    VCModal,
    VCModalClose,
    VCModalContent,
    VCModalTitle,
} from '@vuecs/overlays';
import type { PropType } from 'vue';
import { computed, defineComponent } from 'vue';
import { formatLogTime, resolveLogLevelGroup } from './helpers';

/**
 * One log entry in full: its fields, the whole message and every label,
 * sorted by name.
 */
export default defineComponent({
    components: {
        VCModal,
        VCModalClose,
        VCModalContent,
        VCModalTitle,
    },
    props: {
        entity: {
            type: Object as PropType<Log | null>,
            default: null,
        },
        index: {
            type: Number,
            default: 0,
        },
    },
    emits: ['close'],
    setup(props, { emit }) {
        const open = computed(() => props.entity !== null);

        const time = computed(() => (props.entity ? formatLogTime(props.entity.time) : ''));
        const group = computed(() => (props.entity ? resolveLogLevelGroup(props.entity.level) : null));

        const labels = computed(() => Object.entries(props.entity?.labels || {})
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([key, value]) => ({ key, value: String(value) })));

        const handleOpenChange = (value: boolean) => {
            if (!value) {
                emit('close');
            }
        };

        return {
            group,
            handleOpenChange,
            labels,
            open,
            time,
        };
    },
});
</script>
<template>
    <VCModal
        :open="open"
        @update:open="handleOpenChange"
    >
        <VCModalContent class="modal-lg">
            <template v-if="entity">
                <div class="modal-header">
                    <VCModalTitle class="mb-0 text-base font-semibold">
                        Log entry {{ index + 1 }}
                    </VCModalTitle>
                    <VCModalClose class="btn-close" />
                </div>
                <div class="modal-body log-details">
                    <dl class="log-details-fields">
                        <dt>Time</dt>
                        <dd>
                            <time :datetime="entity.time">{{ time }}</time>
                            <span class="log-details-muted">{{ entity.time }}</span>
                        </dd>
                        <dt>Level</dt>
                        <dd :class="'log-level-' + group">
                            <span class="log-level-badge">{{ entity.level }}</span>
                        </dd>
                        <dt>Service</dt>
                        <dd>{{ entity.service }}</dd>
                        <dt>Channel</dt>
                        <dd>{{ entity.channel }}</dd>
                    </dl>

                    <div class="log-details-section">
                        <h6>Message</h6>
                        <pre class="log-details-message">{{ entity.message }}</pre>
                    </div>

                    <div class="log-details-section">
                        <h6>Labels</h6>
                        <table
                            v-if="labels.length > 0"
                            class="log-details-labels"
                        >
                            <tbody>
                                <tr
                                    v-for="label in labels"
                                    :key="label.key"
                                >
                                    <th scope="row">
                                        {{ label.key }}
                                    </th>
                                    <td>{{ label.value }}</td>
                                </tr>
                            </tbody>
                        </table>
                        <p
                            v-else
                            class="log-details-muted"
                        >
                            This entry has no labels.
                        </p>
                    </div>
                </div>
            </template>
        </VCModalContent>
    </VCModal>
</template>
