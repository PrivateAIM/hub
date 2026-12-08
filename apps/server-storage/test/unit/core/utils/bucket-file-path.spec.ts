/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { BadRequestError } from '@privateaim/errors';
import { describe, expect, it } from 'vitest';
import { normalizeBucketFilePath } from '../../../../src/core/utils/index.ts';

describe('core/utils/normalizeBucketFilePath', () => {
    it.each([
        ['main.py', 'main.py'],
        ['src/main.py', 'src/main.py'],
        ['./src/main.py', 'src/main.py'],
        ['././main.py', 'main.py'],
        ['src//main.py', 'src/main.py'],
        ['src/./main.py', 'src/main.py'],
        ['src/main.py/', 'src/main.py'],
        ['.hidden', '.hidden'],
        ['a..b/c', 'a..b/c'],
    ])('should normalize %j to %j', (input, output) => {
        expect(normalizeBucketFilePath(input)).toEqual(output);
    });

    it.each([
        ['/etc/passwd', 'absolute'],
        ['//etc/passwd', 'absolute'],
        ['../x', '".."'],
        ['src/../../x', '".."'],
        ['src/..', '".."'],
        ['src\\main.py', 'backslash'],
        ['main\r\n.py', 'control character'],
        ['main\0.py', 'control character'],
        ['main\u007F.py', 'control character'],
        ['', 'no file'],
        ['.', 'no file'],
        ['./', 'no file'],
        [`${'a'.repeat(300)}/${'b'.repeat(250)}`, 'it is longer than 512'],
        [`src/${'a'.repeat(257)}`, 'file name is longer than 256'],
    ])('should refuse %j', (input, reason) => {
        expect(() => normalizeBucketFilePath(input)).toThrow(BadRequestError);
        expect(() => normalizeBucketFilePath(input)).toThrow(reason);
    });

    it('should name the refused path on one line', () => {
        expect(() => normalizeBucketFilePath('a\nb')).toThrow('"a\\nb"');
    });

    it('should accept a path of exactly 512 characters', () => {
        const input = `${'a'.repeat(255)}/${'b'.repeat(256)}`;

        expect(normalizeBucketFilePath(input)).toEqual(input);
    });
});
