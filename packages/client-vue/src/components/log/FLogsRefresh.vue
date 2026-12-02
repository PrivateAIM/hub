<!--
  - Copyright (c) 2025.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import { VCButton } from '@vuecs/button';
import { VCCountdown } from '@vuecs/countdown';
import { VCIcon } from '@vuecs/icon';
import {
    computed,
    defineComponent,
    ref,
} from 'vue';

export default defineComponent({
    components: {
        VCButton,
        VCCountdown,
        VCIcon,
    },
    props: {
        busy: {
            type: Boolean,
            default: false,
        },
        interval: {
            type: Number,
            default: 5,
        },
        enabled: {
            type: Boolean,
            default: true,
        },
    },
    emits: ['refresh'],
    setup(props, { emit }) {
        const active = ref(props.enabled);

        // Clamp to at least 1s so a 0/negative interval can't produce a 0ms
        // countdown that ends immediately and storms the API.
        const intervalMs = computed(() => Math.max(1, props.interval) * 1000);

        const toggle = () => {
            active.value = !active.value;
        };

        // The countdown renders nothing: it only drives the next refresh, and
        // the buttons show the state (a spinning refresh icon while a refresh
        // runs, play/pause and their titles otherwise).
        // The countdown is only mounted while `active` and not `busy`. When the
        // parent reloads it sets `busy`, which unmounts the countdown; once the
        // reload finishes the countdown re-mounts and counts down again — so the
        // auto-refresh loops without overlapping requests.
        const handleEnd = () => {
            emit('refresh');
        };

        const refresh = () => {
            emit('refresh');
        };

        return {
            active,
            intervalMs,
            toggle,
            handleEnd,
            refresh,
        };
    },
});
</script>
<template>
    <div class="flex flex-row items-center gap-2">
        <VCCountdown
            v-if="active && !busy"
            :time="intervalMs"
            @end="handleEnd"
        >
            <template #default />
        </VCCountdown>
        <VCButton
            size="xs"
            :color="active ? 'neutral' : 'primary'"
            :variant="active ? 'soft' : 'solid'"
            :title="active ? `Auto-refresh every ${interval}s: pause` : 'Auto-refresh paused: resume'"
            :aria-label="active ? 'Pause auto-refresh' : 'Resume auto-refresh'"
            :aria-pressed="!active"
            @click.prevent="toggle"
        >
            <VCIcon :name="active ? 'fa6-solid:pause' : 'fa6-solid:play'" />
        </VCButton>
        <VCButton
            size="xs"
            color="primary"
            :disabled="busy"
            :title="busy ? 'Refreshing' : 'Refresh now'"
            aria-label="Refresh now"
            @click.prevent="refresh"
        >
            <VCIcon
                name="fa6-solid:arrows-rotate"
                :class="{ 'animate-spin': busy }"
            />
        </VCButton>
    </div>
</template>
