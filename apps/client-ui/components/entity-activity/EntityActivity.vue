<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script setup lang="ts">
import { AStatsWindowSwitch, ENTITY_STATS_WINDOWS, useEntityStats } from '@authup/client-web-admin';
import {
    injectTranslatorLocale,
    usePermissionCheck,
    useTranslation,
    useTranslations,
} from '@authup/client-web-kit';
import { TranslatorTranslationAppKey, TranslatorTranslationNamespace } from '@authup/i18n';
import { injectTelemetryHTTPClient } from '@privateaim/client-vue';
import { DomainEventName, PermissionName } from '@privateaim/kit';
import { EventScope } from '@privateaim/telemetry-kit';
import { VCStatCard } from '@vuecs/elements';
import { computed, onMounted, ref } from 'vue';
import { assertBuckets } from './helpers';
import type { EntityActivityBox, EntityActivityLoadFn } from './types';

/**
 * The boxes above the list of an entity: its total, and how many of its rows
 * the audit log saw created, updated and deleted in the chosen window. The
 * counterpart of authup's `AEntityActivity`, which reads authup's own events.
 *
 * The boxes follow the realm of the list, not its search. A window past the
 * retention of the events is disabled, since the server refuses it. Without
 * `event_read`, or without an answer of the telemetry service, only the total
 * is shown.
 */
const props = defineProps<{
    /** The entity type, the `refType` of its events. */
    type: string,
    /** The statistic of the entity, for the total. */
    load: EntityActivityLoadFn,
    /** The realm the list shows. */
    realmId: string | null | undefined,
}>();

const telemetry = injectTelemetryHTTPClient();
const locale = injectTranslatorLocale();

const canReadEvents = usePermissionCheck({ name: PermissionName.EVENT_READ });

const window = ref<keyof typeof ENTITY_STATS_WINDOWS>('7d');
const windowEntry = computed(() => ENTITY_STATS_WINDOWS[window.value]);

// Read in the browser only: the answer is not handed over by the server
// render, which would ask in vain.
const mounted = ref(false);

onMounted(() => {
    mounted.value = true;
});

const totalStats = useEntityStats({
    load: async (query) => assertBuckets(await props.load(query)),
    filters: () => ({ realmId: props.realmId ?? null }),
    // the total ignores the window, so it never reloads on a switch
    window: ENTITY_STATS_WINDOWS['7d'],
    paused: () => !mounted.value,
});

const eventStats = useEntityStats({
    load: async (query) => assertBuckets(await telemetry.event.getStats(query)),
    filters: () => ({
        scope: EventScope.ENTITY,
        refType: props.type,
        realmId: props.realmId ?? null,
    }),
    window: windowEntry,
    groups: ['name'],
    paused: () => !mounted.value || !canReadEvents.value,
});

const countOf = (name: `${DomainEventName}`) => (eventStats.response.value?.data ?? [])
    .filter((row) => row.name === name)
    .reduce((sum, row) => sum + row.count, 0);

const translations = useTranslations([
    { namespace: TranslatorTranslationNamespace.APP, key: TranslatorTranslationAppKey.ACTIVITY_TOTAL },
    { namespace: TranslatorTranslationNamespace.APP, key: TranslatorTranslationAppKey.ACTIVITY_CREATED },
    { namespace: TranslatorTranslationNamespace.APP, key: TranslatorTranslationAppKey.ACTIVITY_UPDATED },
    { namespace: TranslatorTranslationNamespace.APP, key: TranslatorTranslationAppKey.ACTIVITY_DELETED },
    { namespace: TranslatorTranslationNamespace.APP, key: TranslatorTranslationAppKey.ACTIVITY_ALL_TIME },
]);

const inDays = useTranslation({
    namespace: TranslatorTranslationNamespace.APP,
    key: TranslatorTranslationAppKey.ACTIVITY_IN_DAYS,
    data: { days: computed(() => windowEntry.value.days) },
});
const inHours = useTranslation({
    namespace: TranslatorTranslationNamespace.APP,
    key: TranslatorTranslationAppKey.ACTIVITY_IN_HOURS,
    data: { hours: computed(() => windowEntry.value.days * 24) },
});
const windowHint = computed(() => (windowEntry.value.unit === 'hour' ? inHours.value : inDays.value));

const retentionDays = computed(() => eventStats.response.value?.meta.retentionDays ?? 0);
const coverage = computed(() => ({ retentionDays: retentionDays.value }));
const retentionTitle = useTranslation({
    namespace: TranslatorTranslationNamespace.APP,
    key: TranslatorTranslationAppKey.STATS_WINDOW_RETAINED,
    data: { days: retentionDays },
});

const boxes = computed(() => {
    const { format } = new Intl.NumberFormat(locale.value);
    const output : EntityActivityBox[] = [];

    if (totalStats.response.value && !totalStats.forbidden.value) {
        output.push({
            key: 'total',
            label: translations.activityTotal,
            value: format(totalStats.response.value.meta.total),
            hint: translations.activityAllTime,
        });
    }

    if (canReadEvents.value && eventStats.response.value && !eventStats.forbidden.value) {
        output.push(
            {
                key: DomainEventName.CREATED,
                label: translations.activityCreated,
                value: format(countOf(DomainEventName.CREATED)),
                hint: windowHint.value,
            },
            {
                key: DomainEventName.UPDATED,
                label: translations.activityUpdated,
                value: format(countOf(DomainEventName.UPDATED)),
                hint: windowHint.value,
            },
            {
                key: DomainEventName.DELETED,
                label: translations.activityDeleted,
                value: format(countOf(DomainEventName.DELETED)),
                hint: windowHint.value,
            },
        );
    }

    return output;
});

const busy = computed(() => totalStats.busy.value || eventStats.busy.value);
const hasOperations = computed(() => boxes.value.length > 1);
</script>
<template>
    <div
        v-if="boxes.length > 0"
        class="mb-3 transition-opacity"
        :class="{ 'opacity-60': busy }"
    >
        <div
            v-if="hasOperations"
            class="mb-2 flex flex-wrap items-center justify-between gap-2"
        >
            <AStatsWindowSwitch
                v-model="window"
                :coverage="coverage"
                :disabled-title="retentionTitle"
            />
        </div>
        <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <VCStatCard
                v-for="box in boxes"
                :key="box.key"
                :label="box.label"
                :value="box.value"
                :subtitle="box.hint"
            />
        </div>
    </div>
</template>
