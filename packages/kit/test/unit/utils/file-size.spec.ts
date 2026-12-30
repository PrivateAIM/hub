/*
 * Copyright (c) 2026.
 *  Author Peter Placzek (tada5hi)
 *  For the full copyright and license information,
 *  view the LICENSE file that was distributed with this source code.
 */

import { describe, expect, it } from 'vitest';
import { humanFileSize } from '../../../src/utils/file-size';
import type { HumanFileSizeInput } from '../../../src/utils/types';

describe('humanFileSize', () => {
    it.each([null, undefined, 'not-a-number', '', ' ', NaN, Infinity])('should return an empty string for %j', (input) => {
        expect(humanFileSize(input)).toBe('');
    });

    it.each<[HumanFileSizeInput, string]>([
        [0, '0 B'],
        [1023, '1023 B'],
        [1024, '1.0 KiB'],
        [1024 * 1024, '1.0 MiB'],
        [-2048, '-2.0 KiB'],
        // a stringified SQL bigint; 13039739469 is the value that overflowed an int (#1507)
        ['2048', '2.0 KiB'],
        ['13039739469', '12.1 GiB'],
        [13_039_739_469n, '12.1 GiB'],
        // beyond MAX_SAFE_INTEGER: lossy, but the label holds
        [BigInt(Number.MAX_SAFE_INTEGER) * 4n, '32.0 PiB'],
    ])('should format %s as %s', (input, expected) => {
        expect(humanFileSize(input)).toBe(expected);
    });

    it('should round to the requested decimal places', () => {
        expect(humanFileSize(1536, false, 2)).toBe('1.50 KiB');
        expect(humanFileSize(1536, false, 0)).toBe('2 KiB');
    });

    it('should use SI units on request', () => {
        expect(humanFileSize(1000, true)).toBe('1.0 kB');
        expect(humanFileSize(1_000_000_000, true)).toBe('1.0 GB');
    });
});
