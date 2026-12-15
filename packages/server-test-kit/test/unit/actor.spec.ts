/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { PermissionError } from '@authup/access';
import { describe, expect, it } from 'vitest';
import { createDenyAllActor } from '../../src/actor.ts';

describe('createDenyAllActor', () => {
    it('should deny with authup\'s PermissionError and keep the hub actor shape', async () => {
        const actor = createDenyAllActor('realm-a');

        await expect(actor.permissionEvaluator.preEvaluate({ name: 'node_create' }))
            .rejects.toThrow(PermissionError);

        expect(actor.realm).toEqual({ id: 'realm-a', name: 'test-realm' });
        expect(actor.identity).toEqual({ id: expect.any(String), type: 'user' });
        expect(actor.metadata).toEqual({});
    });
});
