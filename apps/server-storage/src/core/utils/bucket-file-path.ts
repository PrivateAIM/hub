/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { BadRequestError } from '@privateaim/errors';

// The lengths of the bucket_files.path and bucket_files.name columns.
const PATH_MAX_LENGTH = 512;
const NAME_MAX_LENGTH = 256;

// eslint-disable-next-line no-control-regex
const CONTROL_CHARACTER = /[\u0000-\u001F\u007F]/;

function refuse(input: string, reason: string): never {
    // JSON quoting escapes control characters: the message stays one line.
    throw new BadRequestError(`The file path ${JSON.stringify(input)} is not allowed: ${reason}.`);
}

/**
 * One spelling per file (no `.` segment, no repeated or trailing slash), so
 * UNIQUE(bucket_id, path) catches every spelling of a stored file. Refuses a
 * path that is absolute, leaves its folder, carries a backslash or a control
 * character, or does not fit its column.
 */
export function normalizeBucketFilePath(input: string): string {
    if (CONTROL_CHARACTER.test(input)) {
        refuse(input, 'it contains a control character');
    }

    if (input.includes('\\')) {
        refuse(input, 'it contains a backslash');
    }

    if (input.startsWith('/')) {
        refuse(input, 'it is absolute');
    }

    const segments = input
        .split('/')
        .filter((segment) => segment.length > 0 && segment !== '.');

    if (segments.includes('..')) {
        refuse(input, 'it contains a ".." segment');
    }

    if (segments.length === 0) {
        refuse(input, 'it names no file');
    }

    if (segments[segments.length - 1].length > NAME_MAX_LENGTH) {
        refuse(input, `its file name is longer than ${NAME_MAX_LENGTH} characters`);
    }

    const output = segments.join('/');

    if (output.length > PATH_MAX_LENGTH) {
        refuse(input, `it is longer than ${PATH_MAX_LENGTH} characters`);
    }

    return output;
}
