/*
 * Copyright (c) 2022-2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */
import type { Log } from '@privateaim/telemetry-kit';
import {
    computed,
    defineComponent,
    h,
    toRef,
} from 'vue';
import type { PropType, VNode } from 'vue';
import { DEFAULT_LOG_COLUMNS, LogColumn } from './constants';
import {
    buildLogGridTemplate,
    formatLogTime,
    splitLogMessage,
} from './helpers';

/**
 * One log entry as a row of fixed columns (number, time, level, and
 * optionally service and channel, then message), so every message starts at the same column. A multi-line
 * message shows its first line as the summary and the rest as
 * preformatted output below it. Clicking the row (or its number) emits
 * `open`, for a view of the whole entry.
 */
export default defineComponent({
    props: {
        index: {
            type: Number,
            default: 0,
        },
        entity: {
            type: Object as PropType<Log>,
            required: true,
        },
        columns: {
            type: Array as PropType<LogColumn[]>,
            default: () => [...DEFAULT_LOG_COLUMNS],
        },
    },
    emits: ['open'],
    setup(props, { emit }) {
        const entity = toRef(props, 'entity');
        const index = toRef(props, 'index');

        const message = computed(() => splitLogMessage(entity.value.message));
        const time = computed(() => formatLogTime(entity.value.time));
        const template = computed(() => buildLogGridTemplate(props.columns));

        const open = () => emit('open', entity.value);

        // A click that ends a text selection is a copy, not an open.
        const handleRowClick = () => {
            const selection = typeof window !== 'undefined' ? window.getSelection() : null;

            if (selection && selection.toString().length > 0) {
                return;
            }

            open();
        };

        return () => {
            const cells: VNode[] = [
                h('button', {
                    type: 'button',
                    class: 'log-row-number',
                    'aria-label': `Show log entry ${index.value + 1}`,
                    onClick: (event: Event) => {
                        event.stopPropagation();
                        open();
                    },
                }, [index.value + 1]),
            ];

            if (props.columns.includes(LogColumn.TIME)) {
                cells.push(h('time', {
                    class: 'log-row-time',
                    datetime: entity.value.time,
                    title: entity.value.time,
                }, [time.value]));
            }

            if (props.columns.includes(LogColumn.LEVEL)) {
                cells.push(h('span', { class: 'log-row-level' }, [
                    h('span', { class: 'log-level-badge' }, [entity.value.level]),
                ]));
            }

            if (props.columns.includes(LogColumn.SERVICE)) {
                cells.push(h('span', { class: 'log-row-service', title: entity.value.service }, [entity.value.service]));
            }

            if (props.columns.includes(LogColumn.CHANNEL)) {
                cells.push(h('span', { class: 'log-row-channel', title: entity.value.channel }, [entity.value.channel]));
            }

            cells.push(h('div', { class: 'log-row-message' }, [
                h('span', { class: 'log-row-summary' }, [message.value.summary]),
                message.value.output ?
                    h('pre', { class: 'log-row-output' }, [message.value.output]) :
                    null,
            ]));

            return h(
                'div',
                {
                    class: ['log-row', `log-level-${entity.value.level}`],
                    style: { gridTemplateColumns: template.value },
                    'data-level': entity.value.level,
                    onClick: handleRowClick,
                },
                cells,
            );
        };
    },
});
