/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { ICondition } from '@rapiq/core';
import { contains, or } from '@rapiq/core';

/**
 * The condition of a filter panel's search: the term in the selected field,
 * or in any of `fields`. A field the page does not offer (a hand-edited
 * link) reads as none. Every field must be in the entity's server-side
 * `filters.allowed`.
 */
export function buildSearchCondition(
    text: string,
    field: string,
    fields: readonly string[],
) : ICondition | undefined {
    if (!text) {
        return undefined;
    }

    if (fields.includes(field)) {
        return contains(field, text);
    }

    const conditions = fields.map((el) => contains(el, text));

    return conditions.length === 1 ? conditions[0] : or(...conditions);
}

/** A panel value as the option list of an enum, labelled by its words. */
export function buildEnumOptions(input: Record<string, string>) : { value: string, label: string }[] {
    return Object.values(input).map((value) => {
        const words = value.replace(/([A-Z])/g, ' $1').toLowerCase();

        return { value, label: words.charAt(0).toUpperCase() + words.slice(1) };
    });
}
