/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { KeyValidator } from '@rapiq/core';
import { DomainType } from '@privateaim/core-kit';
import { hasUnboundedReach, isPermissionError } from '@authup/access';
import { REGISTRY_READ_PERMISSIONS } from '../entities/registry/constants.ts';
import { REGISTRY_PROJECT_READ_PERMISSIONS } from '../entities/registry-project/constants.ts';
import type { QueryDecodeContext, RelationReadGate } from './types.ts';

/**
 * Read gate per relation TARGET type: the grants an actor needs to join the
 * type onto another read, through `include` or through a dotted field,
 * filter or sort key. Each entry mirrors the target's own read gate, so
 * "may read the type" and "may join it" stay one predicate. Keyed by type,
 * not by path: a relation added later to a gated type is gated wherever it
 * appears.
 *
 * A realm-scoped target (`unboundedReach`) is joined only for a grant that
 * reaches every realm: joined rows are not narrowed by reach, so a grant
 * scoped to its own realm would read other realms' rows through the join.
 * Rejected for now: authup's per-row redaction after the fetch
 * (`redactUnreachedRelations`), which keeps the own-realm rows (#2073).
 *
 * Absent types are ungated: their joined rows are data the parent's reader
 * sees anyway (analyses, projects, nodes, master images).
 */
export const RELATION_TARGET_READ_GATES: Partial<Record<`${DomainType}`, RelationReadGate>> = {
    [DomainType.REGISTRY]: { names: REGISTRY_READ_PERMISSIONS },
    [DomainType.REGISTRY_PROJECT]: { names: REGISTRY_PROJECT_READ_PERMISSIONS, unboundedReach: true },
};

/**
 * Build a rapiq `relations.validate` hook from a schema's `schemaMapping`.
 * rapiq calls it per relation hop against the schema governing that hop
 * (`include=node.registry` asks the node schema about `registry`) and, on a
 * rejection, drops the relation together with every deeper relation and
 * every dotted field, filter or sort key through it: a denied join is
 * stripped, not answered with 403.
 *
 * A decode without an actor is a system call and passes; every request
 * decode passes one. An evaluator failure other than a denial propagates.
 */
export function createRelationsReadGate(
    mapping: Record<string, `${DomainType}`>,
): KeyValidator<QueryDecodeContext | undefined> {
    return async (name, context) => {
        const target = mapping[name];
        const gate = target ? RELATION_TARGET_READ_GATES[target] : undefined;

        if (!gate || !context?.actor) {
            return true;
        }

        const { permissionEvaluator } = context.actor;

        try {
            await permissionEvaluator.preEvaluateOneOf({ name: gate.names });

            if (gate.unboundedReach) {
                return await hasUnboundedReach(permissionEvaluator, gate.names);
            }

            return true;
        } catch (e) {
            if (isPermissionError(e)) {
                return false;
            }

            throw e;
        }
    };
}
