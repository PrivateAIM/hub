<!--
  - Copyright (c) 2022-2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import { describeUserAgent } from '@authup/client-web-components';
import type { Event } from '@privateaim/telemetry-kit';
import { VCDescriptionList } from '@vuecs/elements';
import type { DescriptionListItem } from '@vuecs/elements';
import { VCFormSection } from '@vuecs/forms';
import { VCLink } from '@vuecs/link';
import { VCTimeago } from '@vuecs/timeago';
import type { PropType } from 'vue';
import { computed, defineComponent } from 'vue';
import { buildEventRecordLink } from '../../../../utils';

type Change = {
    field: string,
    previous: string,
    next: string,
};

function formatValue(value: unknown) : string {
    if (value === undefined) {
        return '–';
    }

    return typeof value === 'string' ? value : JSON.stringify(value);
}

/** The changes an entity update recorded: `data.diff`, one entry per field. */
function readChanges(data: Event['data']) : Change[] {
    const diff = data?.diff;

    if (!diff || typeof diff !== 'object') {
        return [];
    }

    return Object.entries(diff as Record<string, { previous?: unknown, next?: unknown }>)
        .map(([field, entry]) => ({
            field,
            previous: formatValue(entry?.previous),
            next: formatValue(entry?.next),
        }));
}

/**
 * An event: the records it references, what happened, who did it and from
 * where, and the fields an update changed.
 */
export default defineComponent({
    components: {
        VCDescriptionList,
        VCFormSection,
        VCLink,
        VCTimeago,
    },
    props: {
        entity: {
            type: Object as PropType<Event>,
            required: true,
        },
    },
    setup(props) {
        // the event's own reference comes first; a read without the relation has none
        const references = computed(() => (props.entity.references ?? []).map((row) => ({
            type: row.refType,
            id: row.refId,
            to: buildEventRecordLink(row.refType, row.refId),
        })));

        const changes = computed(() => readChanges(props.entity.data));

        const dataFormatted = computed(() => (props.entity.data && Object.keys(props.entity.data).length > 0 ?
            JSON.stringify(props.entity.data, null, 2) :
            null));

        const eventItems = computed<DescriptionListItem[]>(() => [
            {
                key: 'name',
                label: 'Name',
                value: `${props.entity.scope}.${props.entity.name}`,
            },
            {
                key: 'createdAt',
                label: 'Created at',
                value: props.entity.createdAt,
            },
            {
                key: 'keptUntil',
                label: 'Kept until',
                value: props.entity.expiring ? props.entity.expiresAt : null,
            },
            {
                key: 'id',
                label: 'ID',
                value: props.entity.id,
            },
        ]);

        const actorItems = computed<DescriptionListItem[]>(() => [
            {
                key: 'actor',
                label: 'Actor',
                value: props.entity.actorName ?? props.entity.actorId,
            },
            {
                key: 'type',
                label: 'Type',
                value: props.entity.actorType,
            },
            {
                key: 'id',
                label: 'ID',
                value: props.entity.actorId,
            },
        ]);

        const requestItems = computed<DescriptionListItem[]>(() => [
            {
                key: 'request',
                label: 'Request',
                value: props.entity.requestPath ?
                    `${props.entity.requestMethod ?? ''} ${props.entity.requestPath}`.trim() :
                    null,
            },
            {
                key: 'ipAddress',
                label: 'IP address',
                value: props.entity.requestIpAddress,
            },
            { key: 'device', label: 'Device' },
        ]);

        return {
            actorItems,
            changes,
            dataFormatted,
            device: computed(() => describeUserAgent(props.entity.requestUserAgent)),
            eventItems,
            references,
            requestItems,
        };
    },
});
</script>
<template>
    <div>
        <VCFormSection
            v-if="references.length > 0"
            title-tag="h2"
            title="References"
            description="The records this event is about."
        >
            <ul class="vc-form-section-full flex flex-wrap gap-2">
                <li
                    v-for="reference in references"
                    :key="`${reference.type}:${reference.id}`"
                    class="inline-flex items-center gap-1.5 rounded border border-border px-2.5 py-1 text-sm"
                >
                    <span class="text-xs text-fg-muted">{{ reference.type }}</span>
                    <VCLink
                        v-if="reference.to"
                        :to="reference.to"
                        class="font-mono text-xs"
                    >
                        {{ reference.id }}
                    </VCLink>
                    <span
                        v-else
                        class="font-mono text-xs"
                    >{{ reference.id }}</span>
                </li>
            </ul>
        </VCFormSection>
        <VCFormSection
            title-tag="h2"
            title="Event"
            description="What happened and when."
        >
            <VCDescriptionList
                class="vc-form-section-full"
                :items="eventItems"
            >
                <template #value-name="{ value }">
                    <span class="font-mono">{{ value }}</span>
                </template>
                <template #value-createdAt="{ value }">
                    <VCTimeago
                        v-if="value"
                        :datetime="value"
                    />
                </template>
                <template #value-keptUntil="{ value }">
                    <VCTimeago
                        v-if="value"
                        :datetime="value"
                    />
                </template>
                <template #value-id="{ value }">
                    <span class="font-mono">{{ value }}</span>
                </template>
            </VCDescriptionList>
        </VCFormSection>
        <VCFormSection
            title-tag="h2"
            title="Actor"
            description="Who caused the event."
        >
            <VCDescriptionList
                class="vc-form-section-full"
                :items="actorItems"
            >
                <template #value-id="{ value }">
                    <span
                        v-if="value"
                        class="font-mono"
                    >{{ value }}</span>
                </template>
            </VCDescriptionList>
        </VCFormSection>
        <VCFormSection
            title-tag="h2"
            title="Request"
            description="The request that caused the event."
        >
            <VCDescriptionList
                class="vc-form-section-full"
                :items="requestItems"
            >
                <template #value-request="{ value }">
                    <span
                        v-if="value"
                        class="font-mono"
                    >{{ value }}</span>
                </template>
                <template #value-ipAddress="{ value }">
                    <span
                        v-if="value"
                        class="font-mono"
                    >{{ value }}</span>
                </template>
                <template #value-device>
                    <span :title="entity.requestUserAgent ?? undefined">{{ device ?? entity.requestUserAgent ?? '–' }}</span>
                </template>
            </VCDescriptionList>
        </VCFormSection>
        <VCFormSection
            v-if="changes.length > 0"
            title-tag="h2"
            title="Changes"
            description="The fields the event changed."
        >
            <div class="vc-form-section-full overflow-x-auto">
                <table class="w-full text-sm">
                    <thead>
                        <tr class="text-left text-xs text-fg-muted">
                            <th class="py-1 pe-4 font-semibold">
                                Field
                            </th>
                            <th class="py-1 pe-4 font-semibold">
                                Before
                            </th>
                            <th class="py-1 font-semibold">
                                After
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr
                            v-for="change in changes"
                            :key="change.field"
                            class="border-t border-border align-top"
                        >
                            <td class="py-1.5 pe-4 font-mono">
                                {{ change.field }}
                            </td>
                            <td class="py-1.5 pe-4 font-mono text-error-600 [overflow-wrap:anywhere]">
                                {{ change.previous }}
                            </td>
                            <td class="py-1.5 font-mono text-success-600 [overflow-wrap:anywhere]">
                                {{ change.next }}
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </VCFormSection>
        <details
            v-if="dataFormatted"
            class="mt-4"
        >
            <summary class="cursor-pointer text-sm text-fg-muted">
                Data
            </summary>
            <pre class="mt-2 text-xs bg-bg-muted rounded p-3 overflow-x-auto">{{ dataFormatted }}</pre>
        </details>
    </div>
</template>
