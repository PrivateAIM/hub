<!--
  - Copyright (c) 2021-2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import { injectTelemetryHTTPClient } from '@privateaim/client-vue';
import type { Event } from '@privateaim/telemetry-kit';
import { VCIcon } from '@vuecs/icon';
import { computed, defineComponent } from 'vue';
import { useRoute } from '#imports';
import { useEntityRecord } from '../../../composables/entity-record';

/**
 * An event: what happened to which records, who did it and from where.
 */
export default defineComponent({
    components: { VCIcon },
    async setup() {
        const route = useRoute('admin-events-id');

        // Resolved up front: the handler can run after setup's first await,
        // where `inject()` no longer resolves.
        const httpClient = injectTelemetryHTTPClient();

        const entity = await useEntityRecord<Event>(
            `event:${route.params.id}`,
            () => httpClient.event
                .getOne(route.params.id as string, { relations: ['references'] })
                .then((response) => response.data),
            '/admin/events',
        );

        // The record the event is about, else the scoped event name.
        const subTitle = computed(() => {
            const { refType, refId } = entity.value;

            return refType ? `${refType} · ${refId ?? '–'}` : `${entity.value.scope}.${entity.value.name}`;
        });

        return { entity, subTitle };
    },
});
</script>
<template>
    <div>
        <div class="mb-4">
            <h1 class="title no-border mb-0">
                <VCIcon
                    name="fa6-solid:bullhorn"
                    class="me-1"
                /> {{ entity.name }}
            </h1>
            <p class="sub-title">
                {{ subTitle }}
            </p>
        </div>

        <NuxtPage
            :entity="entity"
        />
    </div>
</template>
