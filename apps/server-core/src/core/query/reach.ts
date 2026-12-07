/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { DomainType } from '@privateaim/core-kit';
import type { ActorContext } from '@privateaim/server-kit';
import type {
    ICondition,
    IQuery,
    Schema,
    SchemaRegistry,
} from '@rapiq/core';
import {
    Fields,
    Query,
    isFilter,
    isFilters,
    isGroupedQuery,
    pruneFiltersByRelations,
    pruneSortsByRelations,
} from '@rapiq/core';
import { ReachCheckField, readDefaultFieldNames } from './projection.ts';
import { RELATION_TARGET_READ_GATES } from './relations.ts';
import type { RelationReadGate, RelationVerdict } from './types.ts';

export function readRelationReachGate(target: string | undefined): RelationReadGate | undefined {
    const gate = target ? RELATION_TARGET_READ_GATES[target as `${DomainType}`] : undefined;

    return gate && gate.reach ? gate : undefined;
}

/**
 * Compile the actor's reach over a realm-scoped target once. A catalog
 * target (no `reach`) is decided by the decode-time gate alone.
 */
export async function compileRelationVerdict(
    actor: ActorContext,
    gate: RelationReadGate | undefined,
): Promise<RelationVerdict> {
    if (!gate || !gate.reach) {
        return 'allow';
    }

    const result = await actor.permissionEvaluator.compile({ name: gate.names });

    switch (result.verdict) {
        case 'allow':
            return 'allow';
        case 'deny':
            return 'deny';
        default:
            return 'check';
    }
}

function collectFilterFields(node: ICondition, prefix: string, output: string[]): void {
    if (isFilter(node)) {
        const field = prefix ? `${prefix}.${node.field}` : node.field;

        output.push(field);

        if (node.operator === 'elemMatch' && typeof node.value === 'object' && node.value !== null) {
            collectFilterFields(node.value as ICondition, field, output);
        }

        return;
    }

    if (isFilters(node)) {
        for (const child of node.value) {
            collectFilterFields(child, prefix, output);
        }
    }
}

function collectKeyRelationPaths(query: IQuery): string[] {
    const names: string[] = [];

    if (query.filters) {
        collectFilterFields(query.filters, '', names);
    }

    if (query.sorts) {
        for (const sort of query.sorts.value) {
            names.push(sort.name);
        }
    }

    const paths = new Set<string>();

    for (const name of names) {
        const segments = name.split('.');

        for (let i = 1; i < segments.length; i++) {
            paths.add(segments.slice(0, i).join('.'));
        }
    }

    return [...paths].sort((a, b) => a.length - b.length);
}

export function resolveRelationTarget(
    path: string,
    schema: Schema<any>,
    registry: SchemaRegistry,
): string | undefined {
    let current: Schema<any> | undefined = schema;
    let target: string | undefined;

    for (const segment of path.split('.')) {
        if (!current) {
            return undefined;
        }

        target = current.mapSchema(segment);
        current = registry.get(target);
    }

    return target;
}

/**
 * Drop every dotted filter and sort key that traverses a realm-scoped relation
 * the actor does not reach in full: unlike a joined row, a filter or sort key
 * cannot be redacted after the fetch, and would reveal the other realms' rows
 * through membership and order.
 */
export async function pruneUnreachedRelationKeys(
    query: IQuery,
    schema: Schema<any>,
    registry: SchemaRegistry,
    actor: ActorContext,
): Promise<IQuery> {
    const paths = collectKeyRelationPaths(query);

    if (paths.length === 0) {
        return query;
    }

    const verdicts = new Map<string, RelationVerdict>();
    const rejected: string[] = [];

    for (const path of paths) {
        const isCovered = rejected.some((item) => path.startsWith(`${item}.`));

        if (isCovered) {
            continue;
        }

        const target = resolveRelationTarget(path, schema, registry);
        const gate = readRelationReachGate(target);

        if (!target || !gate) {
            continue;
        }

        let verdict = verdicts.get(target);

        if (!verdict) {
            verdict = await compileRelationVerdict(actor, gate);
            verdicts.set(target, verdict);
        }

        if (verdict !== 'allow') {
            rejected.push(path);
        }
    }

    if (rejected.length === 0) {
        return query;
    }

    return new Query({
        fields: query.fields,
        filters: query.filters ?
            pruneFiltersByRelations(query.filters, rejected, schema.filters) :
            query.filters,
        relations: query.relations,
        pagination: query.pagination,
        sorts: query.sorts && !isGroupedQuery(query) ?
            pruneSortsByRelations(query.sorts, rejected, schema.sorts) :
            query.sorts,
        groups: query.groups,
        aggregates: query.aggregates,
    });
}

/**
 * Load the default columns of a sparsely selected realm-scoped relation the
 * actor does not reach in full, so the per-row check after the fetch sees the
 * realm and the attributes a grant policy reads. The added columns are
 * `ReachCheckField`s and are trimmed again before the rows are answered.
 */
export async function widenSparseRelationProjections(
    query: IQuery,
    schema: Schema<any>,
    registry: SchemaRegistry,
    actor: ActorContext,
): Promise<IQuery> {
    if (!query.fields || query.fields.value.length === 0) {
        return query;
    }

    const requested = new Map<string, Set<string>>();

    for (const field of query.fields.value) {
        const index = field.name.lastIndexOf('.');

        if (index <= 0) {
            continue;
        }

        const path = field.name.substring(0, index);
        const columns = requested.get(path) ?? new Set<string>();

        columns.add(field.name.substring(index + 1));
        requested.set(path, columns);
    }

    if (requested.size === 0) {
        return query;
    }

    const verdicts = new Map<string, RelationVerdict>();
    const added: ReachCheckField[] = [];

    for (const [path, columns] of requested) {
        const target = resolveRelationTarget(path, schema, registry);
        const gate = readRelationReachGate(target);
        const targetSchema = target ? registry.get(target) : undefined;

        if (!target || !gate || !targetSchema) {
            continue;
        }

        let verdict = verdicts.get(target);

        if (!verdict) {
            verdict = await compileRelationVerdict(actor, gate);
            verdicts.set(target, verdict);
        }

        if (verdict === 'allow') {
            continue;
        }

        const defaults = readDefaultFieldNames(targetSchema) ?? [];

        for (const column of defaults) {
            if (!columns.has(column)) {
                added.push(new ReachCheckField(`${path}.${column}`));
            }
        }
    }

    if (added.length === 0) {
        return query;
    }

    return new Query({
        fields: new Fields([...query.fields.value, ...added]),
        filters: query.filters,
        relations: query.relations,
        pagination: query.pagination,
        sorts: query.sorts,
        groups: query.groups,
        aggregates: query.aggregates,
    });
}
