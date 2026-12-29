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
import { and, defineFilters, lt } from '@rapiq/core';
import { isClientErrorWithStatusCode } from 'hapic';
import {
    computed,
    onBeforeUnmount,
    onMounted,
    ref,
    watch,
} from 'vue';
import { useEntityCounts } from '../../composables/entity-counts';
import type { EntityCountQuery } from '../../composables/types';
import { assertBuckets } from './helpers';
import type { EntityActivityBox } from './types';

/** The server answers the statistic of the events from a cache for as long. */
const CACHE_TIME = 60_000;

/** An event reaches the audit log a moment after the change. */
const EVENT_DELAY = 1_500;

/**
 * The boxes above the list of an entity: its total, and how many of its rows
 * the audit log saw created, updated and deleted in the chosen window. The
 * counterpart of authup's `AEntityActivity`, which reads authup's own events.
 *
 * The boxes follow the realm of the list, not its search. A window past the
 * retention of the events is disabled, since the server refuses it. Without
 * `event_read`, or while the telemetry service never answered, only the total
 * is shown.
 */
const props = defineProps<{
    /** The entity type, the `refType` of its events. */
    type: string,
    /** The list the page shows, for the total. */
    count: EntityCountQuery,
    /** The realm the list shows. Left out for an entity without a realm. */
    realmId?: string | null,
}>();

const telemetry = injectTelemetryHTTPClient();
const locale = injectTranslatorLocale();

// The events of an entity without a realm carry none either. A grant for the
// own realm does not reach them: its zeros would say that nothing happened.
const canReadEvents = usePermissionCheck(() => ({
    name: PermissionName.EVENT_READ,
    ...(props.realmId === undefined ? { realm: null } : {}),
}));

const window = ref<keyof typeof ENTITY_STATS_WINDOWS>('7d');
const windowEntry = computed(() => ENTITY_STATS_WINDOWS[window.value]);

const {
    busy: isCounting,
    counts,
    load: count,
} = useEntityCounts<'total'>({
    queries: () => ({ total: props.count }),
    scope: () => props.realmId ?? '',
});

// in the browser only: the server render hands no number over
onMounted(count);
watch(() => props.realmId, count);

let deletedAt = -CACHE_TIME;

const eventStats = useEntityStats({
    load: async (query) => {
        const now = Date.now();

        // An end makes it another query than the cached one, which would not
        // know of the delete yet. It lies ahead, for a clock that is behind.
        const filters = now - deletedAt < CACHE_TIME ?
            and(defineFilters(query.filters ?? {}), lt('createdAt', new Date(now + CACHE_TIME).toISOString())) :
            query.filters;

        return assertBuckets(await telemetry.event.getStats({ ...query, filters }));
    },
    filters: () => ({
        scope: EventScope.ENTITY,
        refType: props.type,
        ...(props.realmId === undefined ? {} : { realmId: props.realmId }),
    }),
    window: windowEntry,
    groups: ['name'],
    // the server render asks for nothing either: it learns the permission after the setup
    paused: () => !canReadEvents.value,
    onError: (error) => {
        // refused for a retention shorter than the window, which only an answer tells
        if (isClientErrorWithStatusCode(error, 400)) {
            window.value = '24h';
        }
    },
});

let timer : ReturnType<typeof setTimeout> | undefined;

onBeforeUnmount(() => clearTimeout(timer));

/** Call it after a row was deleted on the page. */
const refresh = () => {
    void count();

    if (!canReadEvents.value) {
        return;
    }

    deletedAt = Date.now();
    clearTimeout(timer);
    timer = setTimeout(eventStats.load, EVENT_DELAY);
};

defineExpose({ refresh });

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

// of the last answer: a failed read must not take the switch away
const retentionDays = ref<number>();

watch(eventStats.response, (response) => {
    retentionDays.value = response?.meta.retentionDays ?? retentionDays.value;
});

const canSwitch = computed(() => canReadEvents.value &&
    !eventStats.forbidden.value &&
    retentionDays.value !== undefined);
const coverage = computed(() => ({ retentionDays: retentionDays.value ?? 0 }));
const retentionTitle = useTranslation({
    namespace: TranslatorTranslationNamespace.APP,
    key: TranslatorTranslationAppKey.STATS_WINDOW_RETAINED,
    data: { days: computed(() => retentionDays.value ?? 0) },
});

const boxes = computed(() => {
    const { format } = new Intl.NumberFormat(locale.value);
    const output : EntityActivityBox[] = [];

    const { total } = counts.value;

    // in its place while the one of another realm is read
    if (total !== undefined || isCounting.value) {
        output.push({
            key: 'total',
            label: translations.activityTotal,
            value: total === undefined ? '–' : format(total),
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

const busy = computed(() => isCounting.value || eventStats.busy.value);
</script>
<template>
    <div
        v-if="boxes.length > 0 || canSwitch"
        class="mb-3 transition-opacity"
        :class="{ 'opacity-60': busy }"
    >
        <div
            v-if="canSwitch"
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
