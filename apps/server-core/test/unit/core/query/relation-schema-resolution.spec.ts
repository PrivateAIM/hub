/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { IFilters, IQuery } from '@rapiq/core';
import {
    ErrorCode,
    isFilter,
    isFilters,
} from '@rapiq/core';
import {
    describe,
    expect,
    it,
} from 'vitest';
import { analysisSchema } from '../../../../src/core/entities/analysis/schema.ts';
import { analysisNodeSchema } from '../../../../src/core/entities/analysis-node/schema.ts';
import { nodeSchema } from '../../../../src/core/entities/node/schema.ts';
import { nodeComponentSchema } from '../../../../src/core/entities/node-component/schema.ts';
import { projectSchema } from '../../../../src/core/entities/project/schema.ts';
import { projectNodeSchema } from '../../../../src/core/entities/project-node/schema.ts';
import { registryProjectSchema } from '../../../../src/core/entities/registry-project/schema.ts';
import { decodeQuery } from '../../../../src/core/query/index.ts';

// A junction schema (analysis-node, project-node) does not re-list the fields
// of its related entities in its own filter/sort allow-lists. Instead it maps
// each relation to the related schema via `schemaMapping`, and rapiq resolves a
// dotted key (`analysis.name`) by descending into the related schema's own
// allow-lists. These tests pin that resolution so the dotted entries stay gone.

function filterFields(query: IQuery): string[] {
    const out: string[] = [];
    const walk = (group: IFilters) => {
        for (const condition of group.value) {
            if (isFilters(condition)) {
                walk(condition);

                continue;
            }

            if (isFilter(condition)) {
                out.push(condition.field);
            }
        }
    };

    if (isFilters(query.filters)) {
        walk(query.filters);
    }

    return out;
}

const sortNames = (query: IQuery): string[] => query.sorts.value.map((s) => s.name);

const relationNames = (query: IQuery): string[] => query.relations.value.map((r) => r.name);

describe('relation schema resolution', () => {
    // rapiq 2.5: filters and sorts traverse a relation by the schema's policy
    // (`filters.relations` / `sorts.relations`, defaulting to
    // `relations.allowed`), not by the request's `include` list.
    describe('traversal independent of include', () => {
        it.each([
            [analysisNodeSchema.name, 'analysis.name', undefined],
            [analysisNodeSchema.name, 'analysis.name', 'analysis'],
            [analysisNodeSchema.name, 'analysis.name', 'node'],
            [analysisNodeSchema.name, 'analysis.clientId', undefined],
            [analysisNodeSchema.name, 'analysis.clientId', 'node'],
            [analysisNodeSchema.name, 'node.name', undefined],
            [analysisNodeSchema.name, 'node.name', 'analysis'],
            [projectNodeSchema.name, 'project.name', undefined],
            [projectNodeSchema.name, 'project.name', 'project'],
            [projectNodeSchema.name, 'project.name', 'node'],
            [projectNodeSchema.name, 'node.name', undefined],
            [projectNodeSchema.name, 'node.name', 'project'],
        ])('%s: keeps the %s filter with include=%s', async (schema, key, include) => {
            const query = await decodeQuery({ filter: { [key]: 'x' }, ...(include ? { include } : {}) }, { schema });

            expect(filterFields(query)).toEqual([key]);
            // An unrequested relation is never returned.
            expect(relationNames(query)).toEqual(include ? [include] : []);
        });

        it.each([
            [analysisNodeSchema.name, 'analysis.name', undefined],
            [analysisNodeSchema.name, 'analysis.name', 'analysis'],
            [analysisNodeSchema.name, 'analysis.name', 'node'],
            [analysisNodeSchema.name, 'node.name', undefined],
            [analysisNodeSchema.name, 'node.name', 'analysis'],
            [projectNodeSchema.name, 'project.name', undefined],
            [projectNodeSchema.name, 'project.name', 'project'],
            [projectNodeSchema.name, 'project.name', 'node'],
            [projectNodeSchema.name, 'node.name', undefined],
            [projectNodeSchema.name, 'node.name', 'project'],
        ])('%s: keeps the %s sort with include=%s', async (schema, key, include) => {
            const query = await decodeQuery({ sort: `-${key}`, ...(include ? { include } : {}) }, { schema });

            expect(sortNames(query)).toEqual([key]);
            expect(relationNames(query)).toEqual(include ? [include] : []);
        });

        it('still drops a related filter the target schema does not allow, without an include', async () => {
            const query = await decodeQuery({ filter: { 'analysis.buildHash': 'x' } }, { schema: analysisNodeSchema });

            expect(filterFields(query)).toEqual([]);
        });
    });

    describe('traversal policy', () => {
        // A filter that repeats the to-many relation multiplies the rows the
        // database reads by the nodes of the analysis, once per repetition.
        it.each([
            [analysisSchema.name, 'analysisNodes.nodeId', true],
            [analysisNodeSchema.name, 'analysis.analysisNodes.nodeId', true],
            [analysisSchema.name, 'analysisNodes.analysis.name', false],
            [analysisSchema.name, 'analysisNodes.analysis.analysisNodes.nodeId', false],
            [analysisSchema.name, 'analysisNodes.node.name', false],
            [analysisSchema.name, 'analysisNodes.approvalStatus', false],
            [analysisNodeSchema.name, 'analysis.analysisNodes.analysis.name', false],
        ])('%s: follows analysisNodes to the node id only (%s: %s)', async (schema, key, isKept) => {
            const query = await decodeQuery({ filter: { [key]: 'x' } }, { schema });

            expect(filterFields(query)).toEqual(isKept ? [key] : []);
        });

        it.each([
            [projectSchema.name, 'projectNodes.approvalStatus', true],
            [projectSchema.name, 'projectNodes.nodeId', false],
            [projectSchema.name, 'projectNodes.comment', false],
            [projectSchema.name, 'projectNodes.node.name', false],
            [projectSchema.name, 'projectNodes.project.name', false],
        ])('%s: follows projectNodes to the approval status only (%s: %s)', async (schema, key, isKept) => {
            const query = await decodeQuery({ filter: { [key]: 'x' } }, { schema });

            expect(filterFields(query)).toEqual(isKept ? [key] : []);
        });

        it.each([
            [analysisSchema.name, 'project.projectNodes.approvalStatus'],
            [projectNodeSchema.name, 'project.projectNodes.approvalStatus'],
            [analysisNodeSchema.name, 'analysis.project.projectNodes.approvalStatus'],
        ])('%s: refuses the nodes of its project (%s)', async (schema, key) => {
            await expect(decodeQuery({ filter: { [key]: 'x' } }, { schema })).rejects.toMatchObject({ issues: [{ code: ErrorCode.KEY_INVALID }] });
        });

        it('never includes or sorts by projectNodes', async () => {
            const query = await decodeQuery(
                { sort: 'projectNodes.approvalStatus', include: 'projectNodes' },
                { schema: projectSchema },
            );

            expect(sortNames(query)).not.toContain('projectNodes.approvalStatus');
            expect(relationNames(query)).toEqual([]);
        });

        it('never includes or sorts by analysisNodes', async () => {
            const query = await decodeQuery(
                { sort: 'analysisNodes.nodeId', include: 'analysisNodes' },
                { schema: analysisSchema },
            );

            expect(sortNames(query)).not.toContain('analysisNodes.nodeId');
            expect(relationNames(query)).toEqual([]);
        });

        // Registry data sits behind its own read grants: node and registry-project
        // set `filters.relations` / `sorts.relations` to [], and the policy
        // applies per hop, so no schema reaches the registry through a filter or
        // sort, included or not.
        it.each([
            [nodeSchema.name, 'registry.name', 'registry'],
            [nodeSchema.name, 'registryProject.name', 'registryProject'],
            [nodeSchema.name, 'registryProject.registry.name', 'registryProject.registry'],
            [registryProjectSchema.name, 'registry.name', 'registry'],
            [nodeComponentSchema.name, 'node.registry.name', 'node.registry'],
            [analysisNodeSchema.name, 'node.registry.name', 'node.registry'],
            [analysisNodeSchema.name, 'node.registryProject.name', 'node.registryProject'],
            [projectNodeSchema.name, 'node.registry.name', 'node.registry'],
        ])('%s: drops the %s filter, with and without include=%s', async (schema, key, include) => {
            expect(filterFields(await decodeQuery({ filter: { [key]: 'x' } }, { schema }))).toEqual([]);
            expect(filterFields(await decodeQuery({ filter: { [key]: 'x' }, include }, { schema }))).toEqual([]);
        });

        it.each([
            [nodeSchema.name, 'registryProject.createdAt', 'registryProject'],
            [nodeSchema.name, 'registry.createdAt', 'registry'],
            [registryProjectSchema.name, 'registry.createdAt', 'registry'],
            [nodeComponentSchema.name, 'node.registry.createdAt', 'node.registry'],
        ])('%s: drops the %s sort, with and without include=%s', async (schema, key, include) => {
            expect(sortNames(await decodeQuery({ sort: key }, { schema }))).toEqual([]);
            expect(sortNames(await decodeQuery({ sort: key, include }, { schema }))).toEqual([]);
        });
    });
});
