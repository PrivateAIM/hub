<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script setup lang="ts">
import { useDocumentVisibility, useElementSize, usePreferredReducedMotion } from '@vueuse/core';
import { computed, ref } from 'vue';
import { describeNodeHealth } from './helpers';
import type { NetworkLayout, NodeHealth, PlacedNode } from './types';

/**
 * The hub and the nodes around it. Drawn in the pixels of its container, so
 * the labels keep their size on a phone.
 */
const props = defineProps<{
    layout: NetworkLayout,
    /** The id of the selected node. */
    selected?: string,
}>();

const emit = defineEmits<{ select: [id: string] }>();

/** More dots on one line cannot be told apart. */
const DOTS_LIMIT = 5;
const CHARACTER_WIDTH = 7.5;

const LEGEND = [
    { label: 'Healthy', color: 'var(--dashboard-success)' },
    { label: 'Error', color: 'var(--dashboard-error)' },
    { label: 'Offline, no report', color: 'var(--dashboard-idle)' },
    { label: 'Running analysis', color: 'var(--dashboard-active)' },
];

const container = ref<HTMLElement | null>(null);
const { width } = useElementSize(container, { width: 460, height: 0 });

const visibility = useDocumentVisibility();
const motion = usePreferredReducedMotion();
const isMoving = computed(() => visibility.value === 'visible' && motion.value !== 'reduce');

const size = computed(() => {
    const radiusX = Math.min(Math.max(width.value / 2 - 115, 70), 190);
    // the labels of many nodes need the height
    const radiusY = Math.max(134, props.layout.nodes.length * 10.5);

    return {
        centerX: width.value / 2,
        centerY: radiusY + 52,
        height: 2 * radiusY + 104,
        radiusX,
        radiusY,
    };
});

const getColor = (health: NodeHealth | undefined) => {
    switch (health?.state) {
        case 'healthy':
            return 'var(--dashboard-success)';
        case 'error':
            return 'var(--dashboard-error)';
        default:
            return 'var(--dashboard-idle)';
    }
};

const describe = ({ health, running }: PlacedNode) => {
    if (health?.state === 'offline' || health?.state === 'error') {
        return describeNodeHealth(health).toLowerCase();
    }

    if (running > 0) {
        return `${running} running`;
    }

    return health?.state === 'healthy' ? 'idle' : describeNodeHealth(health).toLowerCase();
};

const shorten = (name: string, space: number) => {
    const length = Math.max(Math.floor(space / CHARACTER_WIDTH), 5);

    return name.length > length ? `${name.slice(0, length - 1).trimEnd()}…` : name;
};

const placed = computed(() => props.layout.nodes.map((entry) => {
    const {
        centerX, 
        centerY, 
        radiusX, 
        radiusY, 
    } = size.value;

    const dx = entry.x * radiusX;
    const dy = entry.y * radiusY;
    const x = centerX + dx;
    const y = centerY + dy;
    const radius = entry.running > 0 ? Math.min(9 + entry.running * 1.5, 15) : 8;
    const gap = radius + 7;

    let labelX = x;
    let labelY = y - 2;
    let space = 2 * radiusX;

    if (entry.anchor === 'start') {
        labelX = x + gap;
        space = width.value - labelX;
    } else if (entry.anchor === 'end') {
        labelX = x - gap;
        space = labelX;
    } else {
        labelY = dy < 0 ? y - gap - 14 : y + gap + 9;
    }

    const parts = [describeNodeHealth(entry.health).toLowerCase()];

    if (entry.running > 0) {
        parts.push(`${entry.running} running`);
    }

    return {
        ...entry,
        color: getColor(entry.health),
        dots: Array.from({ length: Math.min(entry.running, DOTS_LIMIT) }, (_el, index) => ({
            delay: `${-3 * (index / Math.min(entry.running, DOTS_LIMIT)) - 0.4}s`,
            rest: (index + 1) / (Math.min(entry.running, DOTS_LIMIT) + 1),
        })),
        dx,
        dy,
        id: entry.node.id,
        label: `${entry.node.name}, ${parts.join(', ')}`,
        labelX,
        labelY,
        name: shorten(entry.node.name, space),
        note: describe(entry),
        radius,
        x,
        y,
    };
}));

const summary = computed(() => {
    const { hidden, nodes } = props.layout;
    const count = (state: NodeHealth['state']) => nodes.filter((entry) => entry.health?.state === state).length;
    const running = nodes.reduce((sum, entry) => sum + entry.running, 0);

    return `The hub and ${nodes.length} of ${nodes.length + hidden} nodes. ` +
        `${running} running, ${count('error')} with errors, ${count('offline')} offline.`;
});
</script>
<template>
    <div>
        <!-- the block hides what an old width leaves over until the next measure -->
        <div
            ref="container"
            class="overflow-hidden"
        >
            <svg
                role="group"
                :aria-label="summary"
                :width="width"
                :height="size.height"
                class="block"
            >
                <g aria-hidden="true">
                    <line
                        v-for="entry in placed"
                        :key="entry.id"
                        :x1="size.centerX"
                        :y1="size.centerY"
                        :x2="entry.x"
                        :y2="entry.y"
                        :stroke="entry.running ? 'var(--dashboard-active)' : 'var(--dashboard-idle)'"
                        :stroke-opacity="entry.running ? 0.55 : 0.4"
                        :stroke-width="entry.running ? Math.min(1.5 + entry.running, 5) : 1.5"
                        :stroke-dasharray="entry.health?.state === 'offline' ? '4 5' : undefined"
                    />
                    <template
                        v-for="entry in placed"
                        :key="entry.id"
                    >
                        <circle
                            v-for="(dot, index) in entry.dots"
                            :key="index"
                            class="dashboard-dot"
                            :class="{ 'is-moving': isMoving }"
                            :cx="size.centerX"
                            :cy="size.centerY"
                            r="4"
                            :style="{
                                '--dot-x': `${entry.dx}px`,
                                '--dot-y': `${entry.dy}px`,
                                animationDelay: dot.delay,
                                transform: `translate(${entry.dx * dot.rest}px, ${entry.dy * dot.rest}px)`,
                            }"
                        />
                    </template>
                    <circle
                        :cx="size.centerX"
                        :cy="size.centerY"
                        r="27"
                        class="fill-bg-muted stroke-fg"
                        stroke-width="2"
                    />
                    <text
                        :x="size.centerX"
                        :y="size.centerY + 5"
                        text-anchor="middle"
                        class="fill-fg text-sm font-bold"
                    >HUB</text>
                </g>
                <g
                    v-for="entry in placed"
                    :key="entry.id"
                    :data-node="entry.id"
                    role="button"
                    tabindex="0"
                    class="group cursor-pointer outline-none"
                    :aria-label="entry.label"
                    :aria-pressed="entry.id === selected"
                    @click="emit('select', entry.id)"
                    @keydown.enter.prevent="emit('select', entry.id)"
                    @keydown.space.prevent="emit('select', entry.id)"
                >
                    <title>{{ entry.label }}</title>
                    <circle
                        :cx="entry.x"
                        :cy="entry.y"
                        r="20"
                        fill="transparent"
                    />
                    <circle
                        :cx="entry.x"
                        :cy="entry.y"
                        :r="entry.radius + 4"
                        fill="none"
                        stroke-width="2"
                        class="group-focus-visible:stroke-primary-600"
                        :class="entry.id === selected ? 'stroke-fg' : 'stroke-transparent'"
                    />
                    <circle
                        :cx="entry.x"
                        :cy="entry.y"
                        :r="entry.radius"
                        :fill="entry.color"
                        class="stroke-bg-elevated"
                        stroke-width="2"
                    />
                    <text
                        :text-anchor="entry.anchor"
                        class="fill-fg text-[0.8125rem] font-bold"
                    >
                        <tspan
                            :x="entry.labelX"
                            :y="entry.labelY"
                        >{{ entry.name }}</tspan>
                        <tspan
                            :x="entry.labelX"
                            :y="entry.labelY + 13"
                            class="fill-fg-muted text-xs font-normal"
                        >{{ entry.note }}</tspan>
                    </text>
                </g>
            </svg>
        </div>
        <div class="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1.5 text-xs text-fg-muted">
            <span
                v-for="item in LEGEND"
                :key="item.label"
                class="inline-flex items-center gap-1.5"
            >
                <span
                    aria-hidden="true"
                    class="h-2.5 w-2.5 rounded-sm"
                    :style="{ backgroundColor: item.color }"
                />{{ item.label }}
            </span>
            <a
                v-if="layout.hidden > 0"
                href="#node-health"
                class="ml-auto font-bold text-primary-600 hover:underline"
            >and {{ layout.hidden }} more</a>
        </div>
    </div>
</template>
<style scoped>
.dashboard-dot {
    fill: var(--dashboard-active);
    stroke: var(--vc-color-bg-elevated);
    stroke-width: 1.5;
}

.dashboard-dot.is-moving {
    animation: dashboard-dot 3s ease-in-out infinite;
}

@keyframes dashboard-dot {
    from {
        transform: translate(0, 0);
    }

    to {
        transform: translate(var(--dot-x), var(--dot-y));
    }
}

@media (prefers-reduced-motion: reduce) {
    .dashboard-dot.is-moving {
        animation: none;
    }
}
</style>
