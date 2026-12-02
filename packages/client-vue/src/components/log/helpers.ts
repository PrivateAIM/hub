/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { Log } from '@privateaim/telemetry-kit';
import { LogLevel } from '@privateaim/telemetry-kit';
import { LogColumn, LogLevelGroup } from './constants';

const COLUMN_WIDTHS: Record<LogColumn, string> = {
    [LogColumn.TIME]: '16ch',
    [LogColumn.LEVEL]: '7ch',
    [LogColumn.SERVICE]: '18ch',
};

/**
 * The grid tracks of a log row for the columns shown, in the fixed order
 * number, time, level, service, message.
 */
export function buildLogGridTemplate(columns: LogColumn[]): string {
    const tracks = ['2.5rem'];

    for (const column of Object.values(LogColumn)) {
        if (columns.includes(column)) {
            tracks.push(COLUMN_WIDTHS[column]);
        }
    }

    tracks.push('minmax(0, 1fr)');

    return tracks.join(' ');
}

export function resolveLogLevelGroup(level: Log['level']): LogLevelGroup {
    switch (level) {
        case LogLevel.EMERGENCE:
        case LogLevel.ALERT:
        case LogLevel.CRITICAL:
        case LogLevel.ERROR:
            return LogLevelGroup.ERROR;
        case LogLevel.WARNING:
            return LogLevelGroup.WARNING;
        case LogLevel.DEBUG:
            return LogLevelGroup.DEBUG;
        default:
            return LogLevelGroup.INFO;
    }
}

/**
 * A message's first line is its summary; anything after it (a solver's
 * dependency tree, a stack trace) is output shown preformatted below.
 */
export function splitLogMessage(message: string): { summary: string, output: string | null } {
    const index = message.indexOf('\n');

    if (index === -1) {
        return { summary: message, output: null };
    }

    const output = message.substring(index + 1).replace(/\s+$/, '');

    return {
        summary: message.substring(0, index),
        output: output.length > 0 ? output : null,
    };
}

const timeFormat = new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
});

/**
 * `Dec 1, 14:02:11` in the viewer's time zone: precise enough to line
 * entries up against each other, short enough for a fixed column.
 */
export function formatLogTime(time: string): string {
    const date = new Date(time);

    if (Number.isNaN(date.getTime())) {
        return time;
    }

    return timeFormat.format(date);
}

/**
 * Whether an entry matches a free-text search: case-insensitive, over its
 * message and service.
 */
export function matchesLogSearch(entity: Log, search: string): boolean {
    const term = search.trim().toLowerCase();

    if (term.length === 0) {
        return true;
    }

    return entity.message.toLowerCase().includes(term) ||
        (entity.service || '').toLowerCase().includes(term);
}
