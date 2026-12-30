/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { SqlKeyFragment } from '@rapiq/adapter-sql';
import { escapeTableName } from '@rapiq/adapter-sql';
import type { TypeormKeyContext, TypeormKeyLoad, TypeormKeyResolver } from '@rapiq/adapter-typeorm';
import type { ConditionPlan, SchemaKey } from '@rapiq/core';
import { AdapterError } from '@rapiq/core';
import { ProjectNodeEntity } from '../entities/project-node.ts';

const KEY = 'projectNodes.approvalStatus';

const ALIAS = 'project_approval_node';

/**
 * Filters projects by the decisions of their nodes: each condition is an
 * `EXISTS` of its own over the nodes, a negated one its `NOT EXISTS`.
 *
 * Not a one-to-many relation, for which rapiq renders the whole filter into
 * one `EXISTS` over a left join: `ne` would then match a project with some
 * other node, and `null` one without nodes.
 */
export class ProjectNodeApprovalKeyResolver implements TypeormKeyResolver {
    has(key: SchemaKey): boolean {
        return key.name === KEY;
    }

    filter(key: SchemaKey, plan: ConditionPlan, context: TypeormKeyContext): SqlKeyFragment {
        const {
            escapeField,
            filters,
            path,
            queryBuilder,
        } = context;

        const metadata = queryBuilder.connection.getMetadata(ProjectNodeEntity);
        const buildColumn = (name: keyof ProjectNodeEntity) => {
            const { databaseName } = metadata.findColumnWithPropertyName(name)!;

            return `${escapeField(ALIAS)}.${escapeField(databaseName)}`;
        };

        const status = buildColumn('approvalStatus');
        const projectId = filters.buildField(path ? `${path}.id` : 'id');

        const build = (condition: string, isNegated: boolean, params: unknown[] = []) : SqlKeyFragment => [
            `${isNegated ? 'not ' : ''}exists (select 1 from ${escapeTableName(metadata.tablePath, escapeField)} ${escapeField(ALIAS)} ` +
            `where ${buildColumn('projectId')} = ${projectId} and ${condition})`,
            params,
        ];

        if (plan.kind === 'null-check') {
            return build(`${status} is null`, plan.negated);
        }

        // as rapiq compares any other text column
        const fold = (input: string) => ('caseFold' in plan && plan.caseFold ? filters.caseFold(input) : input);

        if (plan.kind === 'compare' && plan.op === 'eq') {
            return build(`${fold(status)} = ${fold(filters.buildParamPlaceholder())}`, plan.negated, [plan.value]);
        }

        if (plan.kind === 'one-of') {
            const condition = `${fold(status)} in (${filters.buildParamsPlaceholders(plan.values).map(fold).join(', ')})`;

            return build(
                plan.includesNull ? `(${condition} or ${status} is null)` : condition,
                plan.negated,
                plan.values,
            );
        }

        throw AdapterError.keyResolverUnsupported('filters', path ? `${path}.${key.name}` : key.name);
    }

    planLoads(): TypeormKeyLoad[] {
        return [];
    }

    mount(): void {
        // to filter by only
    }
}
