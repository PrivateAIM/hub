/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { describe, expect, it } from 'vitest';
import { buildEventReferences } from '../../../src/core';

describe('core/event (buildEventReferences)', () => {
    it('should skip a null key', () => {
        expect(buildEventReferences('analysisNode', {
            id: 'an-1',
            analysisId: null,
            nodeId: 'node-1',
        })).toEqual([{ refType: 'node', refId: 'node-1' }]);
    });

    it('should reference nothing for a type without a map', () => {
        expect(buildEventReferences('registry', { id: 'r-1', realmId: 'realm-1' })).toEqual([]);
    });
});
