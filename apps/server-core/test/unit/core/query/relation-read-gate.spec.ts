/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { Registry, RegistryProject } from '@privateaim/core-kit';
import { DomainType } from '@privateaim/core-kit';
import { PermissionName } from '@privateaim/kit';
import type { IQuery } from '@rapiq/core';
import { defineSchema } from '@rapiq/core';
import { describe, expect, it } from 'vitest';
import { nodeSchema } from '../../../../src/core/entities/node/schema.ts';
import { projectNodeSchema } from '../../../../src/core/entities/project-node/schema.ts';
import { registryProjectSchema } from '../../../../src/core/entities/registry-project/schema.ts';
import {
    ReachCheckField,
    createRelationsReadGate,
    decodeQuery,
    readDefaultFieldNames,
} from '../../../../src/core/query/index.ts';
import { createScopedActor } from '@privateaim/server-test-kit';
import { createPermissionActor } from '../helpers/index.ts';

// Every grant reaches every realm.
const actorWith = (...permissions: string[]) => {
    const actor = createPermissionActor({
        realm: { id: 'realm-1', name: 'realm-1' },
        permissions,
    });

    actor.permissionEvaluator.setCompileResult({ verdict: 'allow' });

    return actor;
};

const relationNames = (query: IQuery) => query.relations.value.map((r) => r.name);
const fieldNames = (query: IQuery) => query.fields.value.map((f) => f.name);

describe('relation read gate', () => {
    it('strips an include of a gated type without its grant', async () => {
        const query = await decodeQuery({ include: 'registry,registryProject' }, { schema: nodeSchema, actor: actorWith() });

        expect(relationNames(query)).toEqual([]);
    });

    it('keeps an include of a gated type with its grant', async () => {
        const query = await decodeQuery({ include: 'registry,registryProject' }, {
            schema: nodeSchema,
            actor: actorWith(PermissionName.REGISTRY_READ, PermissionName.REGISTRY_PROJECT_READ),
        });

        expect(relationNames(query).sort()).toEqual(['registry', 'registryProject']);
    });

    // A dotted field joins and selects the relation without an include.
    it.each([
        ['registry.name', []],
        ['registryProject.name', []],
        ['registryProject.registry.host', [PermissionName.REGISTRY_PROJECT_READ]],
    ])('strips a field-only traversal (fields=%s, granted %o)', async (field, granted) => {
        const query = await decodeQuery({ fields: field }, { schema: nodeSchema, actor: actorWith(...granted) });

        expect(fieldNames(query)).not.toContain(field);
    });

    it('keeps a field-only traversal with every hop granted', async () => {
        const query = await decodeQuery({ fields: 'registryProject.registry.host' }, {
            schema: nodeSchema,
            actor: actorWith(PermissionName.REGISTRY_PROJECT_READ, PermissionName.REGISTRY_READ),
        });

        expect(fieldNames(query)).toContain('registryProject.registry.host');
    });

    // The hop is gated by the type it reaches, whichever schema the path starts at.
    it.each([
        [DomainType.NODE_COMPONENT, 'node.registry'],
        [DomainType.NODE_COMPONENT, 'node.registryProject'],
        [DomainType.PROJECT_NODE, 'node.registry'],
        [DomainType.PROJECT_NODE, 'node.registryProject.registry'],
    ])('gates a nested hop by its target type (%s: %s)', async (schema, include) => {
        const denied = await decodeQuery({ include }, { schema, actor: actorWith() });

        expect(relationNames(denied)).toEqual(['node']);

        const granted = await decodeQuery({ include }, {
            schema,
            actor: actorWith(PermissionName.REGISTRY_READ, PermissionName.REGISTRY_PROJECT_READ),
        });

        expect(relationNames(granted)).toContain(include);
    });

    // A dotted-only selection never narrows the root columns, granted or not;
    // a strip removes only the relation. Root columns named alongside it stay
    // the only root columns.
    it.each([
        ['registry.name', readDefaultFieldNames(nodeSchema)!],
        ['id,registry.name', ['id']],
    ])('keeps the root projection of fields=%s when the relation is stripped', async (fields, root) => {
        const denied = await decodeQuery({ fields }, { schema: nodeSchema, actor: actorWith() });

        expect(fieldNames(denied)).toEqual(root);

        const granted = await decodeQuery({ fields }, { schema: nodeSchema, actor: actorWith(PermissionName.REGISTRY_READ) });

        expect(fieldNames(granted)).toEqual([...root, 'registry.name']);
    });

    it('leaves an ungated type alone', async () => {
        const query = await decodeQuery({ include: 'node,project' }, { schema: projectNodeSchema, actor: actorWith() });

        expect(relationNames(query).sort()).toEqual(['node', 'project']);
    });

    // A realm-scoped target is joined for a grant scoped to some realms too;
    // its rows are narrowed after the fetch (redactUnreachedRelations), so a
    // sparse selection also loads the columns that check reads.
    it('keeps a realm-scoped join for a bounded grant and loads its check columns', async () => {
        const actor = createScopedActor({ realmId: 'realm-1', realmScope: 'own' });
        const query = await decodeQuery({ fields: 'registryProject.name' }, { schema: nodeSchema, actor });

        expect(fieldNames(query)).toContain('registryProject.name');
        expect(query.fields.value.filter((f) => f instanceof ReachCheckField).map((f) => f.name))
            .toContain('registryProject.realmId');
    });

    it('loads no check columns for a grant reaching every realm', async () => {
        const actor = createScopedActor({ realmId: 'realm-1', realmScope: 'any' });
        const query = await decodeQuery({ fields: 'registryProject.name' }, { schema: nodeSchema, actor });

        expect(query.fields.value.filter((f) => f instanceof ReachCheckField)).toEqual([]);
    });

    it('accepts any grant of the target\'s read set', async () => {
        const query = await decodeQuery({ include: 'registry' }, {
            schema: registryProjectSchema,
            actor: actorWith(PermissionName.REGISTRY_MANAGE),
        });

        expect(relationNames(query)).toEqual(['registry']);
    });

    it('runs ungated without an actor (system decode)', async () => {
        const query = await decodeQuery({ include: 'registry' }, { schema: nodeSchema });

        expect(relationNames(query)).toEqual(['registry']);
    });

    it('propagates an evaluator failure that is not a denial', async () => {
        const actor = actorWith();

        actor.permissionEvaluator.setBehavior(() => {
            throw new Error('introspection unavailable');
        });

        await expect(decodeQuery({ include: 'registry' }, { schema: nodeSchema, actor }))
            .rejects.toThrow('introspection unavailable');
    });
});

// No shipped schema filters or sorts into a gated type (node and registry-project
// keep `filters.relations` / `sorts.relations` at []), so pin with a probe schema
// that the hook also prunes a filter- or sort-only traversal.
describe('relation read gate on filter and sort traversal', () => {
    const probeMapping = { registry: DomainType.REGISTRY } as const;
    const probeSchema = defineSchema<{
        id: string, 
        name: string, 
        registryId: string, 
        registry: Registry 
    }>({
        name: 'relation-gate-probe',
        strict: true,
        fields: { allowed: ['id', 'name', 'registryId'] },
        filters: { allowed: ['id', 'name'] },
        sorts: { allowed: ['id', 'name'] },
        relations: { allowed: ['registry'], validate: createRelationsReadGate(probeMapping) },
        schemaMapping: probeMapping,
    });

    it.each([
        [{ filter: { 'registry.name': 'r' } }],
        [{ sort: '-registry.createdAt' }],
    ])('prunes %o without the registry read permission', async (input) => {
        const denied = await decodeQuery(input, { schema: probeSchema, actor: actorWith() });

        expect(JSON.stringify(denied.filters)).not.toContain('registry.');
        expect(denied.sorts.value.map((s) => s.name)).toEqual([]);

        const granted = await decodeQuery(input, { schema: probeSchema, actor: actorWith(PermissionName.REGISTRY_READ) });

        expect(JSON.stringify(granted.filters) + granted.sorts.value.map((s) => s.name).join()).toMatch(/registry\.(name|createdAt)/);
    });
});

// Filter and sort keys cannot be redacted after the fetch, so a key through a
// realm-scoped relation is dropped unless the grant reaches every realm.
describe('relation key pruning through a realm-scoped target', () => {
    const probeMapping = { registryProject: DomainType.REGISTRY_PROJECT } as const;
    const probeSchema = defineSchema<{
        id: string, 
        name: string, 
        registryProject: RegistryProject 
    }>({
        name: 'relation-reach-probe',
        strict: true,
        fields: { allowed: ['id', 'name'] },
        filters: { allowed: ['id', 'name'] },
        sorts: { allowed: ['id', 'name'] },
        relations: { allowed: ['registryProject'], validate: createRelationsReadGate(probeMapping) },
        schemaMapping: probeMapping,
    });

    it.each([
        [{ filter: { 'registryProject.name': 'r' } }],
        [{ sort: '-registryProject.createdAt' }],
    ])('drops %o for a grant scoped to its own realm', async (input) => {
        const own = await decodeQuery(input, { schema: probeSchema, actor: createScopedActor({ realmScope: 'own' }) });

        expect(JSON.stringify(own.filters) + own.sorts.value.map((s) => s.name).join()).not.toContain('registryProject.');

        const any = await decodeQuery(input, { schema: probeSchema, actor: createScopedActor({ realmScope: 'any' }) });

        expect(JSON.stringify(any.filters) + any.sorts.value.map((s) => s.name).join()).toContain('registryProject.');
    });
});
