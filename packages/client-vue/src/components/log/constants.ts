/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

/**
 * The coarse level a log view filters and colors by: the eight syslog
 * levels fold into four.
 */
export enum LogLevelGroup {
    ERROR = 'error',
    WARNING = 'warning',
    INFO = 'info',
    DEBUG = 'debug',
}

/**
 * The columns a viewer can hide; the line number and the message always
 * show.
 */
export enum LogColumn {
    TIME = 'time',
    LEVEL = 'level',
    SERVICE = 'service',
}
