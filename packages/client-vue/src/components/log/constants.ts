/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

/**
 * The columns a viewer can hide; the line number and the message always
 * show.
 */
export enum LogColumn {
    TIME = 'time',
    LEVEL = 'level',
    SERVICE = 'service',
    CHANNEL = 'channel',
}

/**
 * The columns shown until a viewer picks their own: service and channel
 * are opt-in.
 */
export const DEFAULT_LOG_COLUMNS: readonly LogColumn[] = [
    LogColumn.TIME,
    LogColumn.LEVEL,
];
