/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { IFilters, IQuery } from '@rapiq/core';
import type { AnalysisNode } from '@privateaim/core-kit';
import { DomainType } from '@privateaim/core-kit';
import {
    ErrorCode,
    defineSchema,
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
    describe('analysis-node', () => {
        it('resolves a related analysis filter through schemaMapping', async () => {
            const query = await decodeQuery(
                { filter: { 'analysis.name': 'foo' }, include: 'analysis' },
                { schema: analysisNodeSchema },
            );

            expect(filterFields(query)).toContain('analysis.name');
        });

        it('resolves a related analysis clientId filter through schemaMapping', async () => {
            // Node services hold the analysis container's Authup client id
            // (the token's `sub`), not the analysis id — `filter[analysis.clientId]`
            // is how they find the analysis a token belongs to.
            const query = await decodeQuery(
                { filter: { 'analysis.clientId': '6d2ddc5e-8f7a-4f6e-9c0b-2c1e6f1c9a3b' }, include: 'analysis' },
                { schema: analysisNodeSchema },
            );

            expect(filterFields(query)).toContain('analysis.clientId');
        });

        it('resolves a related node filter through schemaMapping', async () => {
            const query = await decodeQuery(
                { filter: { 'node.name': 'bar' }, include: 'node' },
                { schema: analysisNodeSchema },
            );

            expect(filterFields(query)).toContain('node.name');
        });

        it('resolves a related analysis sort through schemaMapping', async () => {
            const query = await decodeQuery(
                { sort: 'analysis.name', include: 'analysis' },
                { schema: analysisNodeSchema },
            );

            expect(sortNames(query)).toContain('analysis.name');
        });

        it('drops a related filter the target schema does not allow', async () => {
            // `buildHash` is a column on analysis but not in analysisSchema.filters
            // — the related schema, not the junction, governs what is filterable.
            const query = await decodeQuery(
                { filter: { 'analysis.buildHash': 'x' }, include: 'analysis' },
                { schema: analysisNodeSchema },
            );

            expect(filterFields(query)).not.toContain('analysis.buildHash');
        });

        it('still resolves the junction\'s own root filters', async () => {
            const query = await decodeQuery(
                { filter: { executionStatus: 'running' } },
                { schema: analysisNodeSchema },
            );

            expect(filterFields(query)).toContain('executionStatus');
        });
    });

    describe('project-node', () => {
        it('resolves a related project sort through schemaMapping', async () => {
            const query = await decodeQuery(
                { sort: 'project.name', include: 'project' },
                { schema: projectNodeSchema },
            );

            expect(sortNames(query)).toContain('project.name');
        });

        it('resolves a related project filter through schemaMapping', async () => {
            const query = await decodeQuery(
                { filter: { 'project.displayName': 'p' }, include: 'project' },
                { schema: projectNodeSchema },
            );

            expect(filterFields(query)).toContain('project.displayName');
        });
    });

    // rapiq 2.5: filters and sorts traverse a relation by the schema's policy
    // (`filters.relations` / `sorts.relations`, defaulting to
    // `relations.allowed`), not by the request's `include` list.
    describe('traversal independent of include', () => {
        it('keeps an analysis.clientId filter without an include', async () => {
            const query = await decodeQuery(
                { filter: { 'analysis.clientId': '6d2ddc5e-8f7a-4f6e-9c0b-2c1e6f1c9a3b' } },
                { schema: analysisNodeSchema },
            );

            expect(filterFields(query)).toEqual(['analysis.clientId']);
            expect(relationNames(query)).toEqual([]);
        });

        it('keeps an analysis.clientId filter while including only node', async () => {
            const query = await decodeQuery(
                { filter: { 'analysis.clientId': '6d2ddc5e-8f7a-4f6e-9c0b-2c1e6f1c9a3b' }, include: 'node' },
                { schema: analysisNodeSchema },
            );

            expect(filterFields(query)).toEqual(['analysis.clientId']);
            expect(relationNames(query)).toEqual(['node']);
        });

        it.each([
            [analysisNodeSchema.name, 'analysis.name', undefined],
            [analysisNodeSchema.name, 'analysis.name', 'node'],
            [analysisNodeSchema.name, 'analysis.clientId', undefined],
            [analysisNodeSchema.name, 'analysis.clientId', 'node'],
            [analysisNodeSchema.name, 'node.name', undefined],
            [analysisNodeSchema.name, 'node.name', 'analysis'],
            [projectNodeSchema.name, 'project.name', undefined],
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
            [analysisNodeSchema.name, 'analysis.name', 'node'],
            [analysisNodeSchema.name, 'node.name', undefined],
            [analysisNodeSchema.name, 'node.name', 'analysis'],
            [projectNodeSchema.name, 'project.name', undefined],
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
        // A schemaMapping entry alone does not permit traversal on a strict schema:
        // `analysis` is mapped here but not in `relations.allowed`.
        const mappedButDisallowed = defineSchema<AnalysisNode>({
            name: 'test-mapped-but-disallowed',
            strict: true,
            filters: { allowed: ['nodeId'] },
            sorts: { allowed: ['createdAt'] },
            relations: { allowed: ['node'] },
            schemaMapping: { node: DomainType.NODE, analysis: DomainType.ANALYSIS },
        });

        // Explicit per-parameter lists replace the `relations.allowed` fallback.
        const explicitlyRestricted = defineSchema<AnalysisNode>({
            name: 'test-explicitly-restricted',
            strict: true,
            filters: { allowed: ['nodeId'], relations: ['analysis'] },
            sorts: { allowed: ['createdAt'], relations: [] },
            relations: { allowed: ['node', 'analysis'] },
            schemaMapping: { node: DomainType.NODE, analysis: DomainType.ANALYSIS },
        });

        it('drops filters and sorts through a mapped relation that is not allowed', async () => {
            const query = await decodeQuery(
                {
                    filter: { 'analysis.name': 'x' }, 
                    sort: 'analysis.name', 
                    include: 'analysis', 
                },
                { schema: mappedButDisallowed },
            );

            expect(filterFields(query)).toEqual([]);
            expect(sortNames(query)).toEqual([]);
            expect(relationNames(query)).toEqual([]);
        });

        it('does not let an include authorize a relation excluded by filters.relations', async () => {
            const query = await decodeQuery(
                { filter: { 'node.name': 'x', 'analysis.name': 'y' }, include: 'node' },
                { schema: explicitlyRestricted },
            );

            expect(filterFields(query)).toEqual(['analysis.name']);
            expect(relationNames(query)).toEqual(['node']);
        });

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

        it('does not let an include authorize a relation excluded by sorts.relations', async () => {
            const query = await decodeQuery(
                { sort: 'node.name', include: 'node,analysis' },
                { schema: explicitlyRestricted },
            );

            expect(sortNames(query)).toEqual([]);
            expect(relationNames(query).sort()).toEqual(['analysis', 'node']);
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
