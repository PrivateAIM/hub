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
    usePermissionCheckState,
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
    toRaw,
    watch,
} from 'vue';
import { useEntityCounts } from '../../composables/entity-counts';
import type { EntityCountQuery } from '../../composables/entity-counts';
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

// Asked for the realm of the events, which is none for an entity without one:
// the zeros of a grant that does not reach them would say that nothing happened.
const { allowed: canReadEvents, settled } = usePermissionCheckState(() => ({
    name: PermissionName.EVENT_READ,
    realm: props.realmId ?? null,
}));

// The server is asked about another realm: until then the boxes keep their place.
const canShowEvents = ref(false);

watch([canReadEvents, settled], () => {
    if (settled.value) {
        canShowEvents.value = canReadEvents.value;
    }
}, { immediate: true });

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

/** The realm the permission was last answered for: a switch reaches the statistic before the check. */
const checkedRealm = ref<string | null>();

watch(settled, (value) => {
    if (value) {
        checkedRealm.value = props.realmId ?? null;
    }
}, { immediate: true, flush: 'sync' });

let deletedAt = -CACHE_TIME;

/** The realm each answer is about, as the one of the last realm stays until the next is there. */
const answerRealms = new WeakMap<object, string | null | undefined>();

const eventStats = useEntityStats({
    load: async (query) => {
        const now = Date.now();
        const { realmId } = props;

        // An end makes it another query than the cached one, which would not
        // know of the delete yet. It lies ahead, for a clock that is behind.
        const filters = now - deletedAt < CACHE_TIME ?
            and(defineFilters(query.filters ?? {}), lt('createdAt', new Date(now + CACHE_TIME).toISOString())) :
            query.filters;

        const answer = assertBuckets(await telemetry.event.getStats({ ...query, filters }));

        answerRealms.set(answer, realmId);

        return answer;
    },
    filters: () => ({
        scope: EventScope.ENTITY,
        refType: props.type,
        ...(props.realmId === undefined ? {} : { realmId: props.realmId }),
    }),
    window: windowEntry,
    groups: ['name'],
    // the server render asks for nothing either: it learns the permission after the setup
    paused: () => !canReadEvents.value || checkedRealm.value !== (props.realmId ?? null),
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

const countOf = (name: `${DomainEventName}`) => {
    const { value: response } = eventStats.response;

    if (!response || answerRealms.get(toRaw(response)) !== props.realmId) {
        return undefined;
    }

    return response.data
        .filter((row) => row.name === name)
        .reduce((sum, row) => sum + row.count, 0);
};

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

    // The server answers a week for six days as well, but the switch offers none.
    if (retentionDays.value && windowEntry.value.days > retentionDays.value) {
        window.value = '24h';
    }
});

const canSwitch = computed(() => canShowEvents.value &&
    !eventStats.forbidden.value &&
    retentionDays.value !== undefined);
const coverage = computed(() => ({ retentionDays: retentionDays.value ?? 0 }));
const retentionTitle = useTranslation({
    namespace: TranslatorTranslationNamespace.APP,
    key: TranslatorTranslationAppKey.STATS_WINDOW_RETAINED,
    data: { days: computed(() => retentionDays.value ?? 0) },
});

const boxes = computed(() => {
    const numberFormat = new Intl.NumberFormat(locale.value);
    // in its place while the number of another realm is read
    const format = (value: number | undefined) => (value === undefined ? '–' : numberFormat.format(value));
    const output : EntityActivityBox[] = [];

    const { total } = counts.value;

    if (total !== undefined || isCounting.value) {
        output.push({
            key: 'total',
            label: translations.activityTotal,
            value: format(total),
            hint: translations.activityAllTime,
        });
    }

    if (canShowEvents.value && eventStats.response.value && !eventStats.forbidden.value) {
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

const busy = computed(() => isCounting.value || eventStats.busy.value || (canShowEvents.value && !settled.value));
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
