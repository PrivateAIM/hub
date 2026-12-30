/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { createUUIDv7 } from '@authup/kit';
import { randomUUID } from 'node:crypto';
import { isValidupError } from 'validup';
import { describe, expect, it } from 'vitest';
import { EventScope } from '../../src/domains/event/constants';
import { EventValidator } from '../../src/domains/event/validator';

describe('EventValidator ids', () => {
    const validator = new EventValidator();
    const base = {
        refType: 'project',
        scope: EventScope.ENTITY,
        name: 'created',
    };

    // a rejected id discards the whole audit record, and Authup mints v7
    it.each(['refId', 'actorId', 'realmId'])('accepts a v4 and a v7 %s', async (key) => {
        for (const id of [randomUUID(), createUUIDv7()]) {
            const result: any = await validator.run({ ...base, [key]: id });

            expect(result[key]).toBe(id);
        }
    });

    it.each(['refId', 'actorId', 'realmId'])('rejects a %s that is no uuid', async (key) => {
        await expect(validator.run({ ...base, [key]: 'foo' })).rejects.toSatisfy(isValidupError);
    });
});
