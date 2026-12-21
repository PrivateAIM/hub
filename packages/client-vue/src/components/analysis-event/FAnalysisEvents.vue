<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import { isServerRuntime } from '@authup/client-web-kit';
import type { AnalysisEvent } from '@privateaim/core-kit';
import type { QueryBuildInput } from '@rapiq/core';
import { VCTimeago } from '@vuecs/timeago';
import { isClientErrorWithStatusCode } from 'hapic';
import type { PropType, Ref, SlotsType } from 'vue';
import { defineComponent, ref, watch } from 'vue';
import type { ListMeta, ListSlotLoadInput } from '../../core';
import { injectCoreHTTPClient } from '../../core';
import FAnalysisEventChanges from './FAnalysisEventChanges.vue';
import FAnalysisEventTarget from './FAnalysisEventTarget.vue';
import type { AnalysisEventsSlotsType } from './types';

/**
 * The events of one analysis as its participants see them
 * (`GET /analyses/:id/events`), with the slot contract of `FEvents`. The
 * endpoint takes paging and the `createdAt` order only, so a filter handed
 * to `load` is ignored.
 */
export default defineComponent({
    components: {
        FAnalysisEventChanges, 
        FAnalysisEventTarget, 
        VCTimeago, 
    },
    // A host view passes list props this list has no use for (`body`,
    // `footer`, `realtime`, `reload`, ...): they must not reach the DOM.
    inheritAttrs: false,
    props: {
        entityId: {
            type: String,
            required: true,
        },
        query: { type: Object as PropType<QueryBuildInput<AnalysisEvent>> },
        loadOnSetup: {
            type: Boolean,
            default: true,
        },
    },
    slots: Object as SlotsType<AnalysisEventsSlotsType>,
    setup(props) {
        const httpClient = injectCoreHTTPClient();

        const meta: Ref<ListMeta<AnalysisEvent>> = ref({
            pagination: {
                limit: 50,
                offset: 0,
            },
        });
        const busy = ref(false);
        const denied = ref(false);
        const data = ref<AnalysisEvent[]>([]);

        // Every request gets a number; only the latest one may write the
        // list, so a slow answer to an earlier order or page never replaces
        // the answer to the current one.
        let requestId = 0;

        const resolve = async (query?: QueryBuildInput<AnalysisEvent>) => {
            const current = ++requestId;

            busy.value = true;

            try {
                const response = await httpClient.analysis.getEvents(props.entityId, query);

                if (current !== requestId) {
                    return;
                }

                data.value = response.data;
                denied.value = false;

                meta.value.pagination = {
                    ...meta.value.pagination,
                    ...response.meta,
                };
                meta.value.total = response.meta.total;
            } catch (e) {
                if (current !== requestId) {
                    return;
                }

                // Out of the caller's reach: no events, not an error.
                if (!isClientErrorWithStatusCode(e, [403, 404])) {
                    throw e;
                }

                denied.value = true;
                data.value = [];
                meta.value.total = 0;
            } finally {
                if (current === requestId) {
                    busy.value = false;
                }
            }
        };

        const load = (input: ListSlotLoadInput = {}) => resolve({
            ...props.query,
            pagination: {
                ...(props.query?.pagination || {}),
                ...(input.pagination || {}),
            },
        });

        // A new order or page size starts over at the first page.
        watch(() => props.query, () => resolve(props.query), { deep: true });

        // Client only: the server render does not await this fetch, so
        // its result would never reach the HTML.
        if (props.loadOnSetup && !isServerRuntime()) {
            Promise.resolve().then(() => resolve(props.query));
        }

        return {
            busy,
            data,
            denied,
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
                v-bind="{ busy, data, meta, load, denied }"
            />
            <slot
                name="body"
                v-bind="{ busy, data, meta, load, denied }"
            >
                <div class="flex flex-col gap-2">
                    <div
                        v-for="item in data"
                        :key="item.id"
                        class="flex flex-row gap-2"
                        data-analysis-event
                    >
                        <div class="min-w-0">
                            <strong>{{ item.refType }}</strong> {{ item.name }}
                            <FAnalysisEventTarget :entity="item" />
                            <template v-if="item.actorType">
                                by {{ item.actorName || item.actorType }}
                            </template>
                            <FAnalysisEventChanges :entity="item">
                                <template #fallback>
                                    <span />
                                </template>
                            </FAnalysisEventChanges>
                        </div>
                        <div class="ms-auto">
                            <VCTimeago :datetime="item.createdAt" />
                        </div>
                    </div>
                </div>
            </slot>
            <slot
                name="footer"
                v-bind="{ busy, data, meta, load, denied }"
            />
        </slot>
    </div>
</template>
