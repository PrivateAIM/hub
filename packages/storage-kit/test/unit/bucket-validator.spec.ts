/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { BadRequestError } from '@privateaim/errors';
import { describe, expect, it } from 'vitest';
import { assertBucketRefPairing } from '../../src/domains/bucket/validator.ts';

describe('assertBucketRefPairing', () => {
    it.each([
        { refType: 'analysis', refId: 'analysis-1' },
        {},
        { refType: null, refId: null },
        { refType: 'analysis' },
    ])('should accept %j', (input) => {
        expect(() => assertBucketRefPairing(input)).not.toThrow();
    });

    it.each([
        { refId: 'analysis-1' },
        { refType: null, refId: 'analysis-1' },
    ])('should reject %j', (input) => {
        expect(() => assertBucketRefPairing(input)).toThrow(BadRequestError);
    });
});
