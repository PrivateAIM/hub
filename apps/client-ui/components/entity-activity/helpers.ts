/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { EntityActivityBuckets, EntityActivityResponse } from './types';

function hasBuckets<T extends EntityActivityResponse>(input: T) : input is T & EntityActivityBuckets {
    const {
        bucket, 
        from, 
        to, 
    } = input.meta;

    return !!bucket && !!from && !!to && input.data.every((row) => !!row.createdAt);
}

/** The answer to a query that groups by a time bucket: the server always names the window. */
export function assertBuckets<T extends EntityActivityResponse>(input: T) : T & EntityActivityBuckets {
    if (!hasBuckets(input)) {
        throw new Error('The statistic is not grouped by a time bucket.');
    }

    return input;
}
