/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { Envix, InvalidValueError, write } from 'envix';
import {
    afterEach,
    describe,
    expect,
    it,
} from 'vitest';
import { readIntStrict } from '../../src';

const KEY = 'HUB_TEST_READ_INT_STRICT';

describe('readIntStrict', () => {
    afterEach(() => {
        write(KEY, undefined);
    });

    it('reads a plain integer', () => {
        write(KEY, '30');
        expect(readIntStrict(KEY, 5)).toBe(30);

        write(KEY, ' -2 ');
        expect(readIntStrict(KEY)).toBe(-2);
    });

    it('falls back to the default when the variable is unset or blank', () => {
        expect(readIntStrict(KEY, 5)).toBe(5);
        expect(readIntStrict(KEY)).toBeUndefined();

        write(KEY, '  ');
        expect(readIntStrict(KEY, 5)).toBe(5);
    });

    it.each(['1.5', '30s', '1e3', '0x10', 'abc', '9'.repeat(20)])('refuses %j instead of truncating it or using the default', (raw) => {
        write(KEY, raw);
        expect(() => readIntStrict(KEY, 5)).toThrow(InvalidValueError);
        expect(() => readIntStrict(KEY)).toThrow(KEY);
    });

    it('does not echo the malformed value in the error', () => {
        write(KEY, 'secret-30s');
        expect(() => readIntStrict(KEY, 5)).toThrow(InvalidValueError);
        expect(() => readIntStrict(KEY, 5)).not.toThrow('secret-30s');
    });

    it('reads from the given envix instance', () => {
        const source = new Envix({ read: (key) => ({ [KEY]: '42' })[key] });

        expect(readIntStrict(KEY, 5, source)).toBe(42);
        expect(readIntStrict(`${KEY}_UNSET`, 5, source)).toBe(5);
    });
});
