/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { describe, expect, it } from 'vitest';
import { collectNonLeadingQueryKeys } from '../../src';

describe('collectNonLeadingQueryKeys', () => {
    it('should report a filter and sort key that leads no declared index', () => {
        expect(collectNonLeadingQueryKeys({
            indexes: [['a']],
            filters: { allowed: ['a', 'b'] },
            sorts: { allowed: ['c'] },
        })).toEqual(['filters.b', 'sorts.c']);
        expect(collectNonLeadingQueryKeys({ filters: { allowed: ['a'] } })).toEqual(['filters.a']);
        expect(collectNonLeadingQueryKeys({ indexes: [[]], filters: { allowed: ['a'] } })).toEqual(['filters.a']);
    });
});
