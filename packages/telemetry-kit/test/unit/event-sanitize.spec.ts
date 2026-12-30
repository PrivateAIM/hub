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
import { EVENT_REFERENCES_MAX, EventScope } from '../../src/domains/event/constants';
import { EventValidator, sanitizeEventData } from '../../src/domains/event/validator';

describe('sanitizeEventData', () => {
    it('should drop credential-named diff keys', () => {
        expect(sanitizeEventData({
            diff: {
                name: { next: 'b', previous: 'a' },
                accountSecret: { next: 's', previous: null },
            },
        })).toEqual({ diff: { name: { next: 'b', previous: 'a' } } });
    });

    it('should drop a diff entry whose previous value is absent', () => {
        // That is the signature of a `select: false` column: present in the
        // save payload, missing from the database pre-image.
        expect(sanitizeEventData({
            diff: {
                token: { next: 't', previous: 'u' },
                other: { next: 'x' },
            },
        })).toEqual({ diff: {} });
    });

    it('should fail closed on a non-object and preserve the empty bag', () => {
        expect(sanitizeEventData('not-an-object')).toBeNull();
        // The entity-event bridge persists `{}` on create/delete — unchanged.
        expect(sanitizeEventData({})).toEqual({});
    });
});

describe('EventValidator client-controlled bounds', () => {
    const validator = new EventValidator();
    const base = {
        refType: 'project',
        scope: EventScope.ENTITY,
        name: 'created',
    };

    // A bound that THROWS does not drop the field — EventComponentCreateHandler
    // catches, emits creationFailed and discards the whole row. These values come
    // straight off the request, so a crawler with a 600-char user agent could
    // erase every audit event it triggered.
    it.each([
        ['requestUserAgent', 600, 512],
        ['requestPath', 400, 256],
        ['actorName', 200, 64],
    ])('truncates an over-long %s instead of dropping the record', async (key, input, expected) => {
        const result: any = await validator.run({ ...base, [key]: 'x'.repeat(input) });

        expect(result[key]).toHaveLength(expected);
        expect(result.refType).toBe('project');
    });

    it('degrades an unparseable request ip instead of dropping the record', async () => {
        // getRequestIP(trustProxy: true) returns the leftmost X-Forwarded-For
        // entry verbatim, so this value is fully client-controlled.
        const result = await validator.run({ ...base, requestIpAddress: 'garbage' });

        expect(result.requestIpAddress).toBeNull();
        expect(result.refType).toBe('project');
    });

    it('still rejects producer-controlled vocabulary', async () => {
        // @ts-expect-error 'model' is outside EventScope on purpose
        await expect(validator.run({ ...base, scope: 'model' })).rejects.toSatisfy(isValidupError);
    });
});

describe('EventValidator references', () => {
    const validator = new EventValidator();
    const base = {
        refType: 'project',
        scope: EventScope.ENTITY,
        name: 'created',
    };

    it('should keep valid references', async () => {
        const references = [
            { refType: 'node', refId: randomUUID() },
            { refType: 'analysis', refId: randomUUID() },
        ];

        const result = await validator.run({ ...base, references });

        expect(result.references).toEqual(references);
    });

    it('should accept a UUIDv7 refId', async () => {
        const references = [{ refType: 'node', refId: createUUIDv7() }];

        const result = await validator.run({ ...base, references });

        expect(result.references).toEqual(references);
    });

    it('should drop an invalid reference and keep the event', async () => {
        const valid = { refType: 'node', refId: randomUUID() };

        const result = await validator.run({
            ...base,
            references: [
                valid,
                { refType: 'node', refId: 'foo' },
                { refType: 'x', refId: randomUUID() },
                { refType: 'nöde', refId: valid.refId },
                { refType: 'node ', refId: valid.refId },
                { refType: 'node' },
                'foo',
                null,
            ],
        } as any);

        expect(result.references).toEqual([valid]);
        expect(result.refType).toBe('project');
    });

    it('should drop a duplicate reference', async () => {
        const reference = { refType: 'node', refId: randomUUID() };

        const result = await validator.run({ ...base, references: [reference, { ...reference }] });

        expect(result.references).toEqual([reference]);
    });

    it('should keep one of two references differing only in case', async () => {
        const reference = { refType: 'node', refId: randomUUID() };
        const variant = { refType: 'Node', refId: reference.refId.toUpperCase() };

        const result = await validator.run({ ...base, references: [reference, variant] });

        expect(result.references).toEqual([reference]);
    });

    it('should cap references at 8', async () => {
        const references = Array.from(
            { length: EVENT_REFERENCES_MAX + 3 },
            () => ({ refType: 'node', refId: randomUUID() }),
        );

        const result = await validator.run({ ...base, references });

        expect(result.references).toEqual(references.slice(0, EVENT_REFERENCES_MAX));
    });

    it.each(['foo', 1, {}, null])('should read a non-array (%s) as no references', async (references) => {
        const result = await validator.run({ ...base, references } as any);

        expect(result.references).toEqual([]);
        expect(result.refType).toBe('project');
    });

    it('should accept an event without references', async () => {
        const result = await validator.run(base);

        expect(result.references).toBeUndefined();
    });
});
