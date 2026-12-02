/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { ICondition, IQuery } from '@rapiq/core';
import { isCondition, isFilter, isFilters } from '@rapiq/core';
import type { ActorContext } from '@privateaim/server-kit';

/**
 * Add every relation prefix of a dotted key path (`a.b.c` → `a`, `a.b`).
 */
function addKeyPathRelations(path: string, out: Set<string>): void {
    const segments = path.split('.');

    for (let i = 1; i < segments.length; i++) {
        out.add(segments.slice(0, i).join('.'));
    }
}

function addConditionRelations(condition: ICondition, prefix: string, out: Set<string>): void {
    if (isFilters(condition)) {
        for (const child of condition.value) {
            addConditionRelations(child, prefix, out);
        }

        return;
    }

    if (!isFilter(condition)) {
        return;
    }

    const field = prefix + condition.field;

    addKeyPathRelations(field, out);

    if (!isCondition(condition.value)) {
        return;
    }

    // An array operator's interior is scoped to its target.
    out.add(field);
    addConditionRelations(condition.value, `${field}.`, out);
}

/**
 * Every relation path a decoded query enters: includes, and the relation
 * hops of filter and sort keys. Since rapiq 2.5 a filter or sort traverses a
 * relation without including it, so includes alone are not the read surface.
 */
export function collectRelationPaths(query: IQuery): string[] {
    const out = new Set<string>();

    for (const relation of query.relations.value) {
        out.add(relation.name);
    }

    addConditionRelations(query.filters, '', out);

    for (const sort of query.sorts.value) {
        addKeyPathRelations(sort.name, out);
    }

    return [...out];
}

/**
 * Check the read grant of every relation path a query enters (includes,
 * filters and sorts, nested hops included), so neither an `include` nor a
 * filter- or sort-only traversal can reach an entity that a direct read of it
 * would refuse. Keys are full paths (`registryProject.registry`).
 *
 * Deliberate simplification: only the grant is checked. Joined rows of a
 * realm-scoped target (registryProject) are not narrowed by realm; that needs
 * a hook on the join condition (plan 021).
 */
export async function preEvaluateRelationReads(
    query: IQuery,
    actor: ActorContext,
    readPermissionsByRelation: Record<string, string[]>,
): Promise<void> {
    for (const path of collectRelationPaths(query)) {
        const names = readPermissionsByRelation[path];

        if (names) {
            await actor.permissionEvaluator.preEvaluateOneOf({ name: names });
        }
    }
}
