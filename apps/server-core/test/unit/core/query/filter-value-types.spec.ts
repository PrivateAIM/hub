/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { IFilter, IFilters } from '@rapiq/core';
import { isFilter, isFilters } from '@rapiq/core';
import { describe, expect, it } from 'vitest';
import { nodeSchema } from '../../../../src/core/entities/node/schema.ts';
import { decodeQuery } from '../../../../src/core/query/index.ts';

function collectLeaves(group: IFilters): IFilter[] {
    const out: IFilter[] = [];

    for (const condition of group.value) {
        if (isFilters(condition)) {
            out.push(...collectLeaves(condition));
        } else if (isFilter(condition)) {
            out.push(condition);
        }
    }

    return out;
}

async function decodeFilter(filter: Record<string, string>): Promise<IFilter[]> {
    const query = await decodeQuery({ filter }, { schema: nodeSchema });

    return collectLeaves(query.filters);
}

/**
 * The schemas declare the type of every filter key, so a filter value is read
 * by its column's type instead of being guessed from the URL text: without
 * `types`, `filter[name]=007` decoded to the number 7.
 */
describe('core/query filter value types', () => {
    it.each([
        ['007'],
        ['true'],
        ['1.0'],
    ])('keeps %j a string on a string column', async (value) => {
        const [leaf] = await decodeFilter({ name: value });

        expect(leaf).toMatchObject({ field: 'name', value });
    });

    it('keeps a version a string', async () => {
        const [leaf] = await decodeFilter({ version: '1.0' });

        expect(leaf).toMatchObject({ field: 'version', value: '1.0' });
    });

    it('reads a flag as a boolean', async () => {
        const [leaf] = await decodeFilter({ hidden: 'true' });

        expect(leaf).toMatchObject({ field: 'hidden', value: true });
    });

    it('leaves a malformed id to the adapter, which answers 400', async () => {
        // uuid keys are undeclared on purpose: a declared uuid type would turn
        // `not-a-uuid` into a filter matching nothing (200, empty page).
        const [leaf] = await decodeFilter({ id: 'not-a-uuid' });

        expect(leaf).toMatchObject({ field: 'id', value: 'not-a-uuid' });
    });
});
