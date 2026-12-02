/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { PermissionError } from '@authup/access';
import { PermissionName } from '@privateaim/kit';
import { createAllowAllActor } from '@privateaim/server-test-kit';
import type { FakeActorContext } from '@privateaim/server-test-kit';
import { PermissionDeniedError } from '@privateaim/errors';
import {
    Field,
    Fields,
    Query,
    Relation,
    Relations,
    Sort,
    Sorts,
    and,
    eq,
    not,
    or,
} from '@rapiq/core';
import { describe, expect, it } from 'vitest';
import { nodeSchema } from '../../../../src/core/entities/node/schema.ts';
import { nodeComponentSchema } from '../../../../src/core/entities/node-component/schema.ts';
import {
    collectRelationPaths,
    decodeQuery,
    preEvaluateRelationReads,
    refuseRelationPathsBelow,
} from '../../../../src/core/query/index.ts';

// Since rapiq 2.5 a filter or sort traverses a relation without including it,
// so the relation gate reads the relation hops of filter and sort keys too.

const PERMISSIONS: Record<string, string[]> = {
    registry: [PermissionName.REGISTRY_READ],
    registryProject: [PermissionName.REGISTRY_PROJECT_READ],
    'registryProject.registry': [PermissionName.REGISTRY_READ],
};

function denying(name: string): FakeActorContext {
    const actor = createAllowAllActor('realm-1');

    actor.permissionEvaluator.setBehavior(({ method, ctx }) => {
        const names = Array.isArray(ctx.name) ? ctx.name : [ctx.name];

        if (method === 'preEvaluateOneOf' && names.includes(name)) {
            throw PermissionError.deniedAll(names);
        }
    });

    return actor;
}

describe('relation read gate', () => {
    describe('collectRelationPaths', () => {
        it('collects every hop of nested filter keys, inside and/or/not groups', () => {
            const query = new Query({
                filters: and(
                    eq('name', 'n'),
                    or(eq('registry.name', 'r'), not(eq('registryProject.registry.host', 'h'))),
                ),
            });

            expect(collectRelationPaths(query).sort()).toEqual([
                'registry',
                'registryProject',
                'registryProject.registry',
            ]);
        });

        it('collects sort and include paths', () => {
            const query = new Query({
                sorts: new Sorts([new Sort('registryProject.createdAt', 'DESC'), new Sort('name')]),
                relations: new Relations([new Relation('registry')]),
            });

            expect(collectRelationPaths(query).sort()).toEqual(['registry', 'registryProject']);
        });

        it('collects every hop of dotted field keys', () => {
            const query = new Query({ fields: new Fields([new Field('name'), new Field('registryProject.registry.host')]) });

            expect(collectRelationPaths(query).sort()).toEqual(['registryProject', 'registryProject.registry']);
        });

        it('collects nothing for root-only keys', () => {
            const query = new Query({ filters: and(eq('name', 'n')), sorts: new Sorts([new Sort('name')]) });

            expect(collectRelationPaths(query)).toEqual([]);
        });
    });

    describe('preEvaluateRelationReads', () => {
        it('denies a filter-only relation path without an include', async () => {
            const query = new Query({ filters: and(eq('registry.name', 'r')) });

            await expect(preEvaluateRelationReads(query, denying(PermissionName.REGISTRY_READ), PERMISSIONS))
                .rejects.toThrow(PermissionError);
        });

        it('denies a sort-only relation path without an include', async () => {
            const query = new Query({ sorts: new Sorts([new Sort('registryProject.createdAt')]) });

            await expect(preEvaluateRelationReads(query, denying(PermissionName.REGISTRY_PROJECT_READ), PERMISSIONS))
                .rejects.toThrow(PermissionError);
        });

        it('denies a nested hop whose own grant is missing', async () => {
            // The first hop (registryProject) passes; the nested registry hop does not.
            const query = new Query({ filters: and(eq('registryProject.registry.name', 'r')) });

            await expect(preEvaluateRelationReads(query, denying(PermissionName.REGISTRY_READ), PERMISSIONS))
                .rejects.toThrow(PermissionError);
        });

        it('authorizes a filter-only path with the related grant', async () => {
            const actor = denying(PermissionName.REGISTRY_PROJECT_READ);
            const query = new Query({ filters: and(eq('registry.name', 'r')) });

            await expect(preEvaluateRelationReads(query, actor, PERMISSIONS)).resolves.toBeUndefined();
            expect(actor.permissionEvaluator.preEvaluateOneOfCalls).toEqual([
                { name: [PermissionName.REGISTRY_READ] },
            ]);
        });

        it('gates a decoded filter-only traversal (node-component → node)', async () => {
            const query = decodeQuery({ filter: { 'node.name': 'n' } }, { schema: nodeComponentSchema });
            const permissions = { node: [PermissionName.NODE_READ] };

            expect(query.relations.value).toEqual([]);
            await expect(preEvaluateRelationReads(query, denying(PermissionName.NODE_READ), permissions))
                .rejects.toThrow(PermissionError);

            const actor = createAllowAllActor('realm-1');

            await preEvaluateRelationReads(query, actor, permissions);
            expect(actor.permissionEvaluator.preEvaluateOneOfCalls).toEqual([{ name: [PermissionName.NODE_READ] }]);
        });

        // rapiq keeps a dotted field without an include and the typeorm adapter
        // joins and selects it; rapiq has no fields.relations to restrict it.
        it.each([
            ['registry.name', PermissionName.REGISTRY_READ],
            ['registryProject.name', PermissionName.REGISTRY_PROJECT_READ],
            ['registryProject.registry.host', PermissionName.REGISTRY_READ],
        ])('gates a decoded field-only traversal (fields=%s)', async (field, denied) => {
            const query = decodeQuery({ fields: field }, { schema: nodeSchema });

            expect(query.relations.value).toEqual([]);
            expect(query.fields.value.map((f) => f.name)).toContain(field);
            await expect(preEvaluateRelationReads(query, denying(denied), PERMISSIONS))
                .rejects.toThrow(PermissionError);
        });

        it('gates a decoded sort-only traversal (node-component → node)', async () => {
            const query = decodeQuery({ sort: '-node.name' }, { schema: nodeComponentSchema });

            await expect(preEvaluateRelationReads(query, denying(PermissionName.NODE_READ), { node: [PermissionName.NODE_READ] }))
                .rejects.toThrow(PermissionError);
        });
    });

    describe('refuseRelationPathsBelow', () => {
        it.each([
            { include: 'node.registry' },
            { fields: 'node.registry.name' },
            { fields: 'node.registryProject.registry.host' },
        ])('refuses a path below the relation (%o)', (input) => {
            const query = decodeQuery(input, { schema: nodeComponentSchema });

            expect(() => refuseRelationPathsBelow(query, 'node')).toThrow(PermissionDeniedError);
        });

        it('keeps the relation itself', () => {
            const query = decodeQuery({
                include: 'node',
                fields: 'node.name',
                filter: { 'node.name': 'n' },
            }, { schema: nodeComponentSchema });

            expect(() => refuseRelationPathsBelow(query, 'node')).not.toThrow();
        });
    });
});
