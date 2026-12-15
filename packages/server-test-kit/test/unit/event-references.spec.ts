/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { describe, expect, it } from 'vitest';
import { collectEventReferenceViolations } from '../../src/index.ts';

describe('collectEventReferenceViolations', () => {
    it('should report a data source without any checked foreign key', () => {
        const violations = collectEventReferenceViolations({ entityMetadatas: [] }, {
            ownTypes: [],
            referenceKeys: {},
            excludedTypeKeys: {},
            realmKeys: {},
        });

        expect(violations).toEqual(['no foreign key was checked']);
    });
});
