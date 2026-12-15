/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { Schema } from '@rapiq/core';
import { ParseError } from '@rapiq/core';
import { describe, expect, it } from 'vitest';
import { nodeSchema } from '../../../../src/core/entities/node/schema.ts';
import { decodeQuery, queryCodec } from '../../../../src/core/query/index.ts';

// Since @rapiq/core 2.6 a key path containing a `__proto__`, `constructor` or
// `prototype` segment is refused like any other disallowed key, on every
// query parameter and wherever in the path the segment sits: the default
// (non-throwing) decode drops it, so it never reaches the IR the adapters
// execute, and a strict decode raises the typed ParseError that
// `sanitizeError` (server-http-kit) maps to a 400. The wire half is pinned by
// `test/unit/http/query-decode-guard.spec.ts`.

const decode = (input: unknown) => decodeQuery(input, { schema: nodeSchema });

const decodeStrict = (input: unknown) => queryCodec.decodeAsync(input as Record<string, any>, {
    // Schema<Node> is invariant; the codec takes Schema<ObjectLiteral> (as in decodeQuery).
    schema: nodeSchema as Schema<any>,
    throwOnFailure: true,
});

/** The decoded IR carries no filter, sort, relation or non-default field from the input. */
async function expectDropped(input: unknown) {
    const query = await decode(input);
    const defaults = await decode({});

    expect(query.filters).toEqual(defaults.filters);
    expect(query.sorts).toEqual(defaults.sorts);
    expect(query.relations).toEqual(defaults.relations);
    expect(query.fields).toEqual(defaults.fields);

    await expect(decodeStrict(input)).rejects.toThrowError(ParseError);
}

describe('core/query key-path guard', () => {
    it('drops a __proto__ filter key path', async () => {
        await expectDropped({ filter: { '__proto__.x': '1' } });
    });

    it('rejects a bare __proto__ own-property filter key', async () => {
        // An object-literal `__proto__` key is neutralized by JS itself, but
        // JSON.parse (and qs-style parsers) create it as an OWN property — the
        // shape a hostile request body/query actually arrives in.
        const malicious = JSON.parse('{"filter": {"__proto__": {"x": "1"}}}');

        expect(Object.prototype.hasOwnProperty.call(malicious.filter, '__proto__')).toBe(true);

        await expect(decode(malicious)).rejects.toThrowError(ParseError);
    });

    it('drops a constructor/prototype filter key path', async () => {
        await expectDropped({ filter: { 'constructor.prototype.x': '1' } });
        await expectDropped({ filter: { 'prototype.x': '1' } });
    });

    it('drops a mid-path __proto__ segment', async () => {
        await expectDropped({ filter: { 'a.__proto__.b': '1' } });
    });

    it('drops a __proto__ sort path', async () => {
        await expectDropped({ sort: '__proto__.x' });
        await expectDropped({ sort: 'constructor' });
    });

    it('drops a __proto__ fields selection', async () => {
        await expectDropped({ fields: '__proto__' });
    });

    it('drops a __proto__ include path', async () => {
        await expectDropped({ include: '__proto__.x' });
    });

    it('drops the raw query-string form', async () => {
        await expectDropped('filter[__proto__.x]=1');
    });

    it('leaves Object.prototype untouched by any attempt', async () => {
        // Negative control for the suite: none of the rejected inputs above may
        // have polluted the prototype as a side effect of parsing-then-throwing.
        const probe: Record<string, unknown> = {};

        expect(probe.x).toBeUndefined();
        expect(Object.prototype.hasOwnProperty.call(Object.prototype, 'x')).toBe(false);
    });
});
