/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { BadRequestError } from '@privateaim/errors';
import type { MessagePosition } from './types.ts';

const SEPARATOR = '|';

/** 1-6 fraction digits: MySQL and Postgres store microseconds. */
const POSITION_PATTERN = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})(?:\.\d{1,6})?Z\|[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

export function encodeMessageCursor(position: MessagePosition): string {
    return Buffer.from(`${position.createdAt}${SEPARATOR}${position.id}`, 'utf8').toString('base64url');
}

/**
 * Both parts reach the database as typed values, so anything it could reject
 * must fail here as a 400, not there as a 500.
 */
export function decodeMessageCursor(cursor: unknown): MessagePosition {
    if (typeof cursor === 'string') {
        const text = Buffer.from(cursor, 'base64url').toString('utf8');
        const match = POSITION_PATTERN.exec(text);

        if (match && isCalendarTime(match[1])) {
            const [createdAt, id] = text.split(SEPARATOR);
            const position: MessagePosition = { createdAt, id };

            // Buffer skips characters outside the alphabet: accept only what
            // encodeMessageCursor() produces.
            if (encodeMessageCursor(position) === cursor) {
                return position;
            }
        }
    }

    throw new BadRequestError('The pull cursor is malformed.');
}

/** `Date` rolls a nonexistent day over; Postgres has no year 0. */
function isCalendarTime(value: string): boolean {
    const date = new Date(`${value}Z`);

    return !Number.isNaN(date.getTime()) &&
        date.getUTCFullYear() > 0 &&
        date.toISOString().startsWith(value);
}
