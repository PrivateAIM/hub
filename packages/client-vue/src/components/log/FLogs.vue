<!--
  - Copyright (c) 2025-2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import { isServerRuntime } from '@authup/client-web-kit';
import type {
    Log,
} from '@privateaim/telemetry-kit';
import type { QueryBuildInput } from '@rapiq/core';
import type { PropType } from 'vue';
import {
    defineComponent,
    ref,
    useTemplateRef,
} from 'vue';
import { useScrollPreserver } from '../../composables';
import type { ListMeta } from '../../core';
import { injectTelemetryHTTPClient } from '../../core';
import FLogTable from './FLogTable.vue';

/**
 * The telemetry logs a query selects (e.g. every entry labelled with one
 * master image), in the shared log view with auto-refresh.
 */
export default defineComponent({
    components: { FLogTable },
    props: {
        query: { type: Object as PropType<QueryBuildInput<Log, 3>> },
        autoRefresh: {
            type: Boolean,
            default: true,
        },
    },
    setup(props) {
        const httpClient = injectTelemetryHTTPClient();

        const meta = ref<ListMeta<Log>>({
            pagination: {
                limit: 50,
                offset: 0,
            },
        });
        const busy = ref(false);
        const data = ref<Log[]>([]);

        const table = useTemplateRef<{ container: HTMLElement | null }>('logTable');
        const { preserve } = useScrollPreserver(() => table.value?.container);

        // The entries on screen stay until the next answer replaces them, so
        // an auto-refresh does not flicker. Only a refresh keeps the scroll
        // position: an empty panel counts as "at the bottom", and newest-first
        // entries must open at the top.
        const resolve = async (query?: QueryBuildInput<Log, 3>) => {
            busy.value = true;

            try {
                const response = await httpClient.log.getMany(query);

                if (data.value.length === 0) {
                    data.value = response.data;
                } else {
                    await preserve(() => {
                        data.value = response.data;
                    });
                }

                meta.value = {
                    ...meta.value,
                    pagination: {
                        ...meta.value.pagination,
                        ...response.meta,
                    },
                };
            } finally {
                busy.value = false;
            }
        };

        const load = (input: ListMeta<Log>) => resolve({
            ...props.query,
            pagination: {
                ...(props.query?.pagination || {}),
                ...(input.pagination || {}),
            },
            filters: {
                ...(props.query?.filters || {}),
                ...(input.filters || {}),
            },
        });

        const reload = () => resolve(props.query);

        // Upstream: authup/authup#3924 (client only until a late server-render refresh is safe)
        // The server render does not await this fetch, so its result never
        // reached the HTML; a 401 on it refreshed the session after the
        // response was sent and spent the refresh token.
        if (!isServerRuntime()) {
            Promise.resolve().then(() => resolve(props.query));
        }

        return {
            busy,
            data,
            load,
            meta,
            reload,
        };
    },
});
</script>
<template>
    <div class="flex flex-col gap-2">
        <slot name="default">
            <slot
                name="header"
                v-bind="{ busy, data, meta, load, reload }"
            />
            <slot
                name="body"
                v-bind="{ busy, data, meta, load, reload }"
            >
                <FLogTable
                    ref="logTable"
                    :data="data"
                    :busy="busy"
                    :auto-refresh="autoRefresh"
                    @refresh="reload"
                />
            </slot>
            <slot
                name="footer"
                v-bind="{ busy, data, meta, load, reload }"
            />
        </slot>
    </div>
</template>
