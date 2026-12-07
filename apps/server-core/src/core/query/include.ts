/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { BuiltInPolicyType, reachesRecordOneOf } from '@authup/access';
import type { ActorContext } from '@privateaim/server-kit';
import type { IQuery, Schema } from '@rapiq/core';
import { isObject } from '@rapiq/core';
import { schemaRegistry } from './module.ts';
import { trimReachCheckFields } from './projection.ts';
import { compileRelationVerdict, readRelationReachGate } from './reach.ts';
import type { RelationReadGate, RelationVerdict } from './types.ts';

type Cache = {
    compiled: Map<string, RelationVerdict>,
    rows: Map<string, boolean>,
};

async function reachesJoinedRow(
    actor: ActorContext,
    target: string,
    gate: RelationReadGate,
    row: Record<string, any>,
    verdicts: Map<string, boolean>,
): Promise<boolean> {
    // A projection that dropped the realm column must not read as a global row.
    if (typeof row.realmId === 'undefined') {
        return false;
    }

    const key = typeof row.id === 'string' ? `${target}:${row.id}` : undefined;
    const cached = key ? verdicts.get(key) : undefined;

    if (typeof cached === 'boolean') {
        return cached;
    }

    const isReached = await reachesRecordOneOf(actor.permissionEvaluator, {
        name: gate.names,
        realm: row.realmId,
        data: { [BuiltInPolicyType.ATTRIBUTES]: row },
    });

    if (key) {
        verdicts.set(key, isReached);
    }

    return isReached;
}

async function redactLevel(
    rows: Record<string, any>[],
    paths: string[],
    schema: Schema<any>,
    actor: ActorContext,
    cache: Cache,
): Promise<void> {
    const roots = new Set(paths.map((path) => path.split('.')[0]!));

    for (const root of roots) {
        const target = schema.mapSchema(root);
        const gate = readRelationReachGate(target);

        let verdict = cache.compiled.get(target);

        if (!verdict) {
            verdict = await compileRelationVerdict(actor, gate);
            cache.compiled.set(target, verdict);
        }

        const keeps = async (item: unknown): Promise<boolean> => {
            if (!isObject(item)) {
                return false;
            }

            switch (verdict) {
                case 'allow':
                    return true;
                case 'deny':
                    return false;
                default:
                    return reachesJoinedRow(actor, target, gate!, item, cache.rows);
            }
        };

        const kept: Record<string, any>[] = [];

        for (const row of rows) {
            const value = row[root];

            if (Array.isArray(value)) {
                const items: Record<string, any>[] = [];

                for (const item of value) {
                    if (await keeps(item)) {
                        items.push(item);
                    }
                }

                row[root] = items;
                kept.push(...items);

                continue;
            }

            if (value === null || typeof value === 'undefined') {
                continue;
            }

            if (await keeps(value)) {
                kept.push(value);
            } else {
                Reflect.deleteProperty(row, root);
            }
        }

        const nested = paths
            .filter((path) => path.startsWith(`${root}.`))
            .map((path) => path.substring(root.length + 1));
        const child = schemaRegistry.get(target);

        if (child && nested.length > 0 && kept.length > 0) {
            await redactLevel(kept, nested, child, actor, cache);
        }
    }
}

/**
 * The relation paths a decoded query hydrates onto its rows: every include,
 * and every relation a dotted field joins without one.
 */
function collectHydratedRelationPaths(query: IQuery): string[] {
    const paths = new Set<string>();

    for (const relation of query.relations.value) {
        paths.add(relation.name);
    }

    for (const field of query.fields.value) {
        const index = field.name.lastIndexOf('.');

        if (index > 0) {
            paths.add(field.name.substring(0, index));
        }
    }

    return [...paths];
}

/**
 * Remove every joined row of a realm-scoped relation that the actor could not
 * read through the target's own read. The decode-time gate
 * (`createRelationsReadGate`) only decides whether the target TYPE may be
 * joined; this applies the target's reach (realm and policies) to each joined
 * row after the fetch. The reach is compiled once per target: `allow` keeps
 * every joined row and `deny` none, while a conditional or per-row verdict
 * evaluates each distinct joined row once. The parent row stays: its own read
 * already passed. The columns a check loaded beyond the requested projection
 * are removed last. Call it on every read that answers a caller with a
 * decoded query. Ported from authup (`core/query/include.ts`).
 */
export async function redactUnreachedRelations<T extends object>(
    rows: T[],
    query: IQuery,
    schema: Schema<any>,
    actor: ActorContext,
): Promise<T[]> {
    if (rows.length === 0) {
        return rows;
    }

    const records = rows as Record<string, any>[];
    const paths = collectHydratedRelationPaths(query);

    if (paths.length > 0) {
        await redactLevel(records, paths, schema, actor, {
            compiled: new Map(),
            rows: new Map(),
        });
    }

    trimReachCheckFields(records, query);

    return rows;
}
