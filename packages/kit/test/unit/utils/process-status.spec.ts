/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { describe, expect, it } from 'vitest';
import type { ProcessStatus } from '../../../src/constants';
import { aggregateProcessStatus } from '../../../src/utils/process-status';

type Status = `${ProcessStatus}` | null;

const cases: [Status[], Status][] = [
    [[], null],
    [[null, null], null],
    [['executed', 'executed'], 'executed'],
    [['executed', null], 'executing'],
    [['stopped', 'executing'], 'executing'],
    [['stopped', 'executed'], 'stopped'],
    [['stopped', null], 'stopped'],
    [['stopping', 'started'], 'started'],
    [['starting', null], 'starting'],
    [['executing', 'failed', null], 'failed'],
];

describe('aggregateProcessStatus', () => {
    it.each(cases)('should aggregate %j to %s', (input, expected) => {
        expect(aggregateProcessStatus(input)).toEqual(expected);
    });
});
