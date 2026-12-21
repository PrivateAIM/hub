<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import { FAnalysisEventChanges, FAnalysisEventTarget, FAnalysisEvents } from '@privateaim/client-vue';
import type { Analysis, AnalysisEvent } from '@privateaim/core-kit';
import type { QueryBuildInput } from '@rapiq/core';
import { VCButton } from '@vuecs/button';
import { VCIcon } from '@vuecs/icon';
import type { PaginationMeta } from '@vuecs/pagination';
import { VCPagination } from '@vuecs/pagination';
import { VCTimeago } from '@vuecs/timeago';
import type { PropType } from 'vue';
import { computed, defineComponent, ref } from 'vue';

const PAGE_LIMIT = 25;

export default defineComponent({
    components: {
        FAnalysisEventChanges,
        FAnalysisEventTarget,
        FAnalysisEvents,
        VCButton,
        VCIcon,
        VCPagination,
        VCTimeago,
    },
    props: { entity: { type: Object as PropType<Analysis> } },
    setup() {
        const direction = ref<'ASC' | 'DESC'>('DESC');

        const query = computed<QueryBuildInput<AnalysisEvent>>(() => ({
            sorts: { createdAt: direction.value },
            pagination: { limit: PAGE_LIMIT },
        }));

        const toggleDirection = () => {
            direction.value = direction.value === 'DESC' ? 'ASC' : 'DESC';
        };

        const toPage = (meta: PaginationMeta) => ({
            pagination: {
                limit: meta.limit,
                offset: meta.offset,
            },
        });

        return {
            direction,
            query,
            toggleDirection,
            toPage,
            PAGE_LIMIT,
        };
    },
});
</script>
<template>
    <div v-if="entity">
        <div class="card-grey card mb-3">
            <div class="card-header">
                <div class="flex flex-row w-full">
                    <div>
                        <span class="title">Events</span>
                    </div>
                    <div class="ms-auto">
                        <VCButton
                            color="primary"
                            variant="outline"
                            size="xs"
                            @click.prevent="toggleDirection"
                        >
                            <VCIcon
                                :name="direction === 'DESC' ? 'fa6-solid:arrow-down-wide-short' : 'fa6-solid:arrow-up-short-wide'"
                                class="me-1"
                            />
                            {{ direction === 'DESC' ? 'Newest first' : 'Oldest first' }}
                        </VCButton>
                    </div>
                </div>
            </div>
            <div class="card-body">
                <FAnalysisEvents
                    :entity-id="entity.id"
                    :query="query"
                >
                    <template #body="{ data, busy, denied }">
                        <template v-if="denied">
                            <p class="text-muted">
                                The events of this analysis are not available to you.
                            </p>
                        </template>
                        <template v-else-if="!busy && data.length === 0">
                            <p class="text-muted">
                                No events recorded.
                            </p>
                        </template>
                        <table
                            v-else
                            class="table w-full"
                        >
                            <thead>
                                <tr>
                                    <th class="text-left">
                                        Event
                                    </th>
                                    <th class="text-left">
                                        Change
                                    </th>
                                    <th class="text-left">
                                        Actor
                                    </th>
                                    <th class="text-center">
                                        Time
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr
                                    v-for="item in data"
                                    :key="item.id"
                                >
                                    <td class="text-left">
                                        <strong>{{ item.refType }}</strong>
                                        {{ item.name }}
                                        <FAnalysisEventTarget :entity="item" />
                                    </td>
                                    <td class="text-left">
                                        <FAnalysisEventChanges :entity="item" />
                                    </td>
                                    <td class="text-left">
                                        <template v-if="item.actorType">
                                            <strong>{{ item.actorType }}</strong>
                                            <template v-if="item.actorName">
                                                {{ item.actorName }}
                                            </template>
                                        </template>
                                        <template v-else>
                                            -
                                        </template>
                                    </td>
                                    <td class="text-center">
                                        <VCTimeago :datetime="item.createdAt" />
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </template>
                    <template #footer="{ meta, busy, load }">
                        <VCPagination
                            :total="meta.total ?? 0"
                            :limit="meta.pagination?.limit ?? PAGE_LIMIT"
                            :offset="meta.pagination?.offset ?? 0"
                            :busy="busy"
                            @load="load(toPage($event))"
                        />
                    </template>
                </FAnalysisEvents>
            </div>
        </div>
    </div>
</template>
