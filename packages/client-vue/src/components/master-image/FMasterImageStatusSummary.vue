<!--
  - Copyright (c) 2026.
  -  Author Peter Placzek (tada5hi)
  -  For the full copyright and license information,
  -  view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import { isServerRuntime } from '@authup/client-web-kit';
import type { PropType } from 'vue';
import { defineComponent, ref } from 'vue';
import { injectCoreHTTPClient } from '../../core';
import { MasterImageStatusFilter } from './constants';
import { buildMasterImageStatusFilters } from './utils';

type Option = {
    key: `${MasterImageStatusFilter}`,
    label: string,
    dotClass: string,
};

const OPTIONS: Option[] = [
    {
        key: MasterImageStatusFilter.ALL,
        label: 'All',
        dotClass: 'bg-fg-muted',
    },
    {
        key: MasterImageStatusFilter.BUILT,
        label: 'Built',
        dotClass: 'bg-status-success',
    },
    {
        key: MasterImageStatusFilter.BUILDING,
        label: 'Building',
        dotClass: 'bg-status-active',
    },
    {
        key: MasterImageStatusFilter.FAILED,
        label: 'Failed',
        dotClass: 'bg-status-error',
    },
    {
        key: MasterImageStatusFilter.NOT_BUILT,
        label: 'Not built',
        dotClass: 'bg-status-idle',
    },
];

/**
 * Counts of master images per build status, one `limit: 1` request per
 * status read through `meta.total`. Each is a button for the filter panel:
 * selecting it emits the status filter, so the page can narrow its list.
 */
export default defineComponent({
    props: {
        modelValue: {
            type: String as PropType<`${MasterImageStatusFilter}`>,
            default: MasterImageStatusFilter.ALL,
        },
    },
    emits: ['update:modelValue'],
    setup(_props, { expose }) {
        const client = injectCoreHTTPClient();

        const counts = ref<Partial<Record<`${MasterImageStatusFilter}`, number>>>({});
        const busy = ref(false);

        const reload = async () => {
            busy.value = true;

            try {
                const totals = await Promise.all(OPTIONS.map(async (option) => {
                    const filters = buildMasterImageStatusFilters(option.key);
                    const response = await client.masterImage.getMany({
                        ...(filters ? { filters } : {}),
                        fields: ['id'],
                        pagination: { limit: 1 },
                    });

                    return [option.key, response.meta.total] as const;
                }));

                counts.value = Object.fromEntries(totals);
            } finally {
                busy.value = false;
            }
        };

        expose({ reload });

        // Client only: the server render does not await this fetch, so
        // its result would never reach the HTML.
        if (!isServerRuntime()) {
            Promise.resolve().then(() => reload());
        }

        return {
            busy,
            counts,
            options: OPTIONS,
            reload,
        };
    },
});
</script>
<template>
    <div
        role="group"
        aria-label="Build status"
        class="-mx-2 flex flex-col"
    >
        <button
            v-for="option in options"
            :key="option.key"
            type="button"
            class="flex min-h-8 cursor-pointer items-center gap-2 rounded-md px-2 text-left text-sm transition-colors"
            :class="modelValue === option.key ? 'bg-bg-muted font-semibold' : 'hover:bg-bg-muted'"
            :aria-pressed="modelValue === option.key"
            :data-status="option.key"
            @click="$emit('update:modelValue', option.key)"
        >
            <span
                aria-hidden="true"
                class="size-2 shrink-0 rounded-full"
                :class="option.dotClass"
            />
            <span class="grow">{{ option.label }}</span>
            <span
                class="tabular-nums"
                :class="option.key === 'failed' && counts.failed ? 'font-semibold text-error-700 dark:text-error-300' : 'text-fg-muted'"
            >
                {{ typeof counts[option.key] === 'number' ? counts[option.key] : '–' }}
            </span>
        </button>
    </div>
</template>
