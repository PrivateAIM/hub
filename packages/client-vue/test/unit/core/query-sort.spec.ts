/*
 * Copyright (c) 2026.
 *  Author Peter Placzek (tada5hi)
 *  For the full copyright and license information,
 *  view the LICENSE file that was distributed with this source code.
 */

import { describe, expect, it } from 'vitest';
import { toQuerySorts } from '../../../src/core/query/sort';

describe('core/query/toQuerySorts', () => {
    it('should map the table sort state to rapiq sorts in order', () => {
        const output = toQuerySorts([
            { key: 'name', direction: 'asc' },
            { key: 'updatedAt', direction: 'desc' },
        ]);

        expect(output).toEqual({ name: 'ASC', updatedAt: 'DESC' });
        expect(Object.keys(output)).toEqual(['name', 'updatedAt']);
    });

    it('should map an empty state to no sorts', () => {
        expect(toQuerySorts([])).toEqual({});
    });
});
