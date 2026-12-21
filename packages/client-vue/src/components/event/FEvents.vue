<!--
  - Copyright (c) 2025.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import { isServerRuntime } from '@authup/client-web-kit';
import type {
    Event,
} from '@privateaim/telemetry-kit';
import type { QueryBuildInput } from '@rapiq/core';
import type { PropType, Ref, SlotsType } from 'vue';
import {
    defineComponent,
    ref,
} from 'vue';
import type { ListMeta } from '../../core';
import { combineFilters, injectTelemetryHTTPClient } from '../../core';
import FEvent from './FEvent';
import type { EventsSlotsType } from './types';

export default defineComponent({
    components: { FEvent },
    // A host view passes list props this list has no use for (`body`,
    // `footer`, `realtime`, `reload`, ...): they must not reach the DOM.
    inheritAttrs: false,
    props: {
        query: { type: Object as PropType<QueryBuildInput<Event, 3>> },
        loadOnSetup: {
            type: Boolean,
            default: true,
        },
    },
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    emits: { deleted: (_item: Event) => true },
    slots: Object as SlotsType<EventsSlotsType>,
    setup(props, { emit }) {
        const httpClient = injectTelemetryHTTPClient();

        const meta: Ref<ListMeta<Event>> = ref({
            pagination: {
                limit: 50,
                offset: 0,
            },
        });
        const busy = ref(false);
        const data = ref<Event[]>([]);

        const resolve = async (query?: QueryBuildInput<Event, 3>) => {
            busy.value = true;

            // `finally`, not a trailing assignment: a rejected request would
            // otherwise leave the table wedged in its loading state until a
            // full page reload.
            try {
                const response = await httpClient.event.getMany(query);

                data.value = response.data;

                meta.value.pagination = {
                    ...meta.value.pagination,
                    ...response.meta,
                };
                meta.value.total = response.meta.total;
            } finally {
                busy.value = false;
            }
        };

        const load = (input: ListMeta<Event> = {}) => resolve({
            ...props.query,
            pagination: {
                ...(props.query?.pagination || {}),
                ...(input.pagination || {}),
            },
            filters: combineFilters(props.query?.filters, input.filters),
        });

        const handleDeleted = (input: Event) => {
            const index = data.value.findIndex((el) => el.id === input.id);

            if (index !== -1) {
                data.value.splice(index, 1);
            }

            emit('deleted', input);
        };

        // Client only: the server render does not await this fetch, so
        // its result would never reach the HTML.
        if (props.loadOnSetup && !isServerRuntime()) {
            Promise.resolve().then(() => resolve(props.query));
        }

        return {
            handleDeleted,
            busy,
            data,
            meta,
            load,
        };
    },
});
</script>
<template>
    <div class="flex flex-col gap-1">
        <slot name="default">
            <slot
                name="header"
                v-bind="{ busy, data, meta, load, deleted: handleDeleted }"
            />
            <slot
                name="body"
                v-bind="{ busy, data, meta, load, deleted: handleDeleted }"
            >
                <div class="log-container">
                    <div class="log-body">
                        <div class="flex flex-col gap-2">
                            <template
                                v-for="(item, key) in data"
                                :key="key"
                            >
                                <FEvent
                                    :entity="item"
                                />
                            </template>
                        </div>
                    </div>
                </div>
            </slot>
            <slot
                name="footer"
                v-bind="{ busy, data, meta, load, deleted: handleDeleted }"
            />
        </slot>
    </div>
</template>
