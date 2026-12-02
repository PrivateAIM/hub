<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import type { Log } from '@privateaim/telemetry-kit';
import { VCIcon } from '@vuecs/icon';
import {
    VCDropdownMenu,
    VCDropdownMenuCheckboxItem,
    VCDropdownMenuContent,
    VCDropdownMenuItemIndicator,
    VCDropdownMenuLabel,
    VCDropdownMenuTrigger,
} from '@vuecs/overlays';
import type { PropType } from 'vue';
import {
    computed,
    defineComponent,
    onMounted,
    ref,
} from 'vue';
import { LogColumn, LogLevelGroup } from './constants';
import FLog from './FLog';
import FLogDetails from './FLogDetails.vue';
import FLogsRefresh from './FLogsRefresh.vue';
import { buildLogGridTemplate, matchesLogSearch, resolveLogLevelGroup } from './helpers';

const LEVEL_GROUP_LABELS: Record<LogLevelGroup, string> = {
    [LogLevelGroup.ERROR]: 'Errors',
    [LogLevelGroup.WARNING]: 'Warnings',
    [LogLevelGroup.INFO]: 'Info',
    [LogLevelGroup.DEBUG]: 'Debug',
};

const COLUMN_LABELS: Record<LogColumn, string> = {
    [LogColumn.TIME]: 'Time',
    [LogColumn.LEVEL]: 'Level',
    [LogColumn.SERVICE]: 'Service',
};

const COLUMNS_STORAGE_KEY = 'privateaim.logs.columns';

function readStoredColumns(): LogColumn[] | null {
    try {
        const raw = window.localStorage.getItem(COLUMNS_STORAGE_KEY);

        if (!raw) {
            return null;
        }

        const parsed: unknown = JSON.parse(raw);

        if (!Array.isArray(parsed)) {
            return null;
        }

        return Object.values(LogColumn).filter((column) => parsed.includes(column));
    } catch {
        return null;
    }
}

/**
 * The log view every log list shares: a level filter, a search and a
 * column menu above a panel of FLog rows, and a modal with the whole entry
 * when a row is clicked. It renders the entries it is given; fetching and
 * paging stay with the caller. With `auto-refresh` the toolbar carries the
 * countdown, pause and refresh-now control, and `refresh` asks the caller
 * to reload.
 *
 * The filter and the search narrow the given entries only (the log
 * endpoints filter by exact label values), and an entry keeps its number
 * from the unfiltered list. The column choice is shared by every log view
 * in the browser. `container` is the scrolling panel, for a caller that
 * keeps the scroll position across refreshes.
 */
export default defineComponent({
    components: {
        FLog,
        FLogDetails,
        FLogsRefresh,
        VCDropdownMenu,
        VCDropdownMenuCheckboxItem,
        VCDropdownMenuContent,
        VCDropdownMenuItemIndicator,
        VCDropdownMenuLabel,
        VCDropdownMenuTrigger,
        VCIcon,
    },
    props: {
        data: {
            type: Array as PropType<Log[]>,
            default: () => [],
        },
        busy: {
            type: Boolean,
            default: false,
        },
        autoRefresh: {
            type: Boolean,
            default: false,
        },
        refreshInterval: {
            type: Number,
            default: 5,
        },
    },
    emits: ['refresh'],
    setup(props, { expose }) {
        const container = ref<HTMLElement | null>(null);

        const level = ref<LogLevelGroup | null>(null);
        const search = ref('');

        const entries = computed(() => props.data.map((entity, index) => ({
            entity,
            index,
            group: resolveLogLevelGroup(entity.level),
        })));

        const levels = computed(() => {
            const counts = new Map<LogLevelGroup, number>();

            for (const entry of entries.value) {
                counts.set(entry.group, (counts.get(entry.group) || 0) + 1);
            }

            return Object.values(LogLevelGroup)
                .filter((group) => counts.has(group))
                .map((group) => ({
                    group,
                    label: LEVEL_GROUP_LABELS[group],
                    count: counts.get(group) || 0,
                }));
        });

        const visible = computed(() => entries.value.filter((entry) => (
            (level.value === null || entry.group === level.value) &&
            matchesLogSearch(entry.entity, search.value)
        )));

        const selectLevel = (value: LogLevelGroup | null) => {
            level.value = value;
        };

        // Read after mount, so a server render and the hydrating client agree.
        const columns = ref<LogColumn[]>(Object.values(LogColumn));
        const template = computed(() => buildLogGridTemplate(columns.value));
        const columnOptions = computed(() => Object.values(LogColumn).map((column) => ({
            column,
            label: COLUMN_LABELS[column],
            shown: columns.value.includes(column),
        })));

        onMounted(() => {
            const stored = readStoredColumns();

            if (stored) {
                columns.value = stored;
            }
        });

        const toggleColumn = (column: LogColumn, shown: boolean | 'indeterminate') => {
            const next = Object.values(LogColumn).filter((item) => (
                item === column ? shown === true : columns.value.includes(item)
            ));

            columns.value = next;

            try {
                window.localStorage.setItem(COLUMNS_STORAGE_KEY, JSON.stringify(next));
            } catch {
                // storage unavailable (private mode): the choice lasts this page only
            }
        };

        const detail = ref<{ entity: Log, index: number } | null>(null);
        const openDetail = (entity: Log, index: number) => {
            detail.value = { entity, index };
        };
        const closeDetail = () => {
            detail.value = null;
        };

        expose({ container });

        return {
            closeDetail,
            columnOptions,
            columns,
            container,
            detail,
            level,
            levels,
            openDetail,
            search,
            selectLevel,
            template,
            toggleColumn,
            visible,
            LogColumn,
        };
    },
});
</script>
<template>
    <div class="log-view">
        <div class="log-toolbar">
            <div
                v-if="data.length > 0"
                role="group"
                aria-label="Filter by level"
                class="log-filter"
            >
                <button
                    type="button"
                    :aria-pressed="level === null"
                    @click="selectLevel(null)"
                >
                    All <span class="log-filter-count">{{ data.length }}</span>
                </button>
                <button
                    v-for="item in levels"
                    :key="item.group"
                    type="button"
                    :class="'log-level-' + item.group"
                    :aria-pressed="level === item.group"
                    @click="selectLevel(item.group)"
                >
                    {{ item.label }} <span class="log-filter-count">{{ item.count }}</span>
                </button>
            </div>
            <div class="log-toolbar-end">
                <input
                    v-if="data.length > 0"
                    v-model="search"
                    type="search"
                    class="log-search"
                    aria-label="Search log messages"
                    placeholder="Search messages"
                >
                <slot name="actions" />
                <FLogsRefresh
                    v-if="autoRefresh"
                    :busy="busy"
                    :interval="refreshInterval"
                    @refresh="$emit('refresh')"
                />
                <VCDropdownMenu>
                    <VCDropdownMenuTrigger
                        class="log-columns-trigger"
                        aria-label="Choose columns"
                    >
                        <VCIcon name="fa6-solid:gear" />
                    </VCDropdownMenuTrigger>
                    <VCDropdownMenuContent align="end">
                        <VCDropdownMenuLabel>Columns</VCDropdownMenuLabel>
                        <VCDropdownMenuCheckboxItem
                            v-for="option in columnOptions"
                            :key="option.column"
                            :model-value="option.shown"
                            @select.prevent
                            @update:model-value="toggleColumn(option.column, $event)"
                        >
                            <VCDropdownMenuItemIndicator>
                                <VCIcon name="fa6-solid:check" />
                            </VCDropdownMenuItemIndicator>
                            {{ option.label }}
                        </VCDropdownMenuCheckboxItem>
                    </VCDropdownMenuContent>
                </VCDropdownMenu>
            </div>
        </div>
        <div
            ref="container"
            class="log-container log-panel"
        >
            <div class="log-body">
                <div
                    v-if="data.length > 0"
                    class="log-row log-row-head"
                    :style="{ gridTemplateColumns: template }"
                    aria-hidden="true"
                >
                    <span class="log-row-number">#</span>
                    <span
                        v-if="columns.includes(LogColumn.TIME)"
                        class="log-row-time"
                    >time</span>
                    <span
                        v-if="columns.includes(LogColumn.LEVEL)"
                        class="log-row-level"
                    >level</span>
                    <span
                        v-if="columns.includes(LogColumn.SERVICE)"
                        class="log-row-service"
                    >service</span>
                    <span class="log-row-message">message</span>
                </div>
                <FLog
                    v-for="entry in visible"
                    :key="entry.index"
                    :entity="entry.entity"
                    :index="entry.index"
                    :columns="columns"
                    @open="openDetail(entry.entity, entry.index)"
                />
                <div
                    v-if="data.length === 0"
                    class="log-empty"
                    role="status"
                >
                    <slot name="empty">
                        No log entries yet.
                    </slot>
                </div>
                <div
                    v-else-if="visible.length === 0"
                    class="log-empty"
                    role="status"
                >
                    No log entries match.
                </div>
            </div>
        </div>
        <FLogDetails
            :entity="detail ? detail.entity : null"
            :index="detail ? detail.index : 0"
            @close="closeDetail"
        />
    </div>
</template>
