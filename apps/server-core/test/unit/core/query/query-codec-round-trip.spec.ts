/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { buildQueryString } from '@privateaim/core-http-kit';
import {
    FilterCompoundOperator,
    eq,
    isFilter,
    or,
} from '@rapiq/core';
import type { Node } from '@privateaim/core-kit';
import { describe, expect, it } from 'vitest';
import { nodeSchema } from '../../../../src/core/entities/node/schema.ts';
import { decodeQuery } from '../../../../src/core/query/index.ts';

// The full wire contract between hub's HTTP clients and its servers: the
// client kits encode via `buildQueryString` (plain URL codec, v2 expression
// dialect), the server decodes via the schema-registry-bound codec in
// `decodeQuery`. These tests drive both halves against each other, so a
// dialect or IR change in either @rapiq/codec-url or @rapiq/core surfaces
// here instead of in a running deployment.
//
// `buildQueryString` returns a `?`-prefixed string; the slice(1) mirrors
// transport, where only the part after `?` reaches the server's query parser.

const roundTrip = async (input: Parameters<typeof buildQueryString<Node>>[0]) => {
    const encoded = buildQueryString<Node>(input);

    return await decodeQuery(encoded.slice(1), { schema: nodeSchema });
};

describe('core/query codec round trip', () => {
    it('returns an empty string for empty input', async () => {
        expect(buildQueryString()).toEqual('');
    });

    it('round-trips typed build input across every parameter', async () => {
        const query = await roundTrip({
            filters: { name: 'x' },
            fields: ['id', 'name'],
            sorts: { createdAt: 'DESC' },
            pagination: { limit: 5 },
        });

        expect(query.filters.value).toHaveLength(1);
        expect(query.filters.value[0]).toMatchObject({ field: 'name', value: 'x' });
        expect(query.fields.value.map((field) => field.name)).toEqual(['id', 'name']);
        expect(query.sorts.value).toEqual([{ name: 'createdAt', operator: 'DESC' }]);
        expect(query.pagination.limit).toEqual(5);
    });

    it('round-trips a compound condition tree built with the helpers', async () => {
        const query = await roundTrip({ filters: or(eq('name', 'a'), eq('name', 'b')) });

        expect(query.filters.operator).toEqual(FilterCompoundOperator.OR);

        const leaves = query.filters.value.filter(isFilter);

        expect(leaves).toHaveLength(2);
        expect(leaves.map((leaf) => leaf.value)).toEqual(['a', 'b']);
    });

    it('clamps the requested limit to the schema pagination bound', async () => {
        const query = await roundTrip({ pagination: { limit: 500 } });

        expect(query.pagination.limit).toEqual(nodeSchema.pagination.maxLimit);
    });

    it('accepts the deprecated sort build-input key alongside the canonical sorts', async () => {
        // rapiq 2.1 made `sorts` canonical and kept `sort` as a deprecated
        // alias, removed in 3.0. hub's own callers were migrated, but
        // client-vue and the HTTP kits are published, so a consumer still
        // spelling it `sort` must keep working — and the URL parameter it
        // encodes to is `sort` either way.
        const encoded = buildQueryString<Node>({ sort: { createdAt: 'DESC' } });

        expect(encoded).toContain('sort=');

        const query = await decodeQuery(encoded.slice(1), { schema: nodeSchema });

        expect(query.sorts.value).toEqual([{ name: 'createdAt', operator: 'DESC' }]);
    });

    it('prunes a filter key outside the allow-list in the legacy bracket dialect', async () => {
        // The expression dialect answers 400 (http/query-surface.spec.ts). The
        // legacy v1 bracket/object form stays lenient and drops the key
        // silently, so pre-v2 clients keep working.
        const query = await decodeQuery({ filter: { publicKey: 'x' } }, { schema: nodeSchema });

        expect(query.filters.value).toHaveLength(0);
    });
});
