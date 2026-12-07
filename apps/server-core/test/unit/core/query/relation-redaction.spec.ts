/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { createScopedActor } from '@privateaim/server-test-kit';
import { describe, expect, it } from 'vitest';
import { nodeSchema } from '../../../../src/core/entities/node/schema.ts';
import { projectNodeSchema } from '../../../../src/core/entities/project-node/schema.ts';
import { decodeQuery, redactUnreachedRelations } from '../../../../src/core/query/index.ts';

const nodes = () => [
    {
        id: 'n-own',
        registryProject: {
            id: 'rp-own', 
            realmId: 'realm-1', 
            name: 'own',
        },
    },
    {
        id: 'n-foreign',
        registryProject: {
            id: 'rp-foreign', 
            realmId: 'realm-2', 
            name: 'foreign',
        },
    },
    {
        id: 'n-global',
        registryProject: {
            id: 'rp-global', 
            realmId: null, 
            name: 'global',
        },
    },
    { id: 'n-none', registryProject: null },
];

describe('redactUnreachedRelations', () => {
    it('keeps the joined rows an own-realm grant reaches and keeps every parent', async () => {
        const actor = createScopedActor({ realmId: 'realm-1', realmScope: 'own' });
        const query = await decodeQuery({ include: 'registryProject' }, { schema: nodeSchema, actor });

        const rows = await redactUnreachedRelations(nodes(), query, nodeSchema, actor);

        expect(rows.map((row) => row.id)).toEqual(['n-own', 'n-foreign', 'n-global', 'n-none']);
        expect(rows.map((row) => row.registryProject?.id)).toEqual(['rp-own', undefined, undefined, undefined]);
        expect(rows[3]).toHaveProperty('registryProject', null);
    });

    it('also keeps global rows for an ownOrNull grant', async () => {
        const actor = createScopedActor({ realmId: 'realm-1', realmScope: 'ownOrNull' });
        const query = await decodeQuery({ include: 'registryProject' }, { schema: nodeSchema, actor });

        const rows = await redactUnreachedRelations(nodes(), query, nodeSchema, actor);

        expect(rows.map((row) => row.registryProject?.id)).toEqual(['rp-own', undefined, 'rp-global', undefined]);
    });

    it('keeps every joined row for a grant reaching every realm', async () => {
        const actor = createScopedActor({ realmId: 'realm-1', realmScope: 'any' });
        const query = await decodeQuery({ include: 'registryProject' }, { schema: nodeSchema, actor });

        const rows = await redactUnreachedRelations(nodes(), query, nodeSchema, actor);

        expect(rows.map((row) => row.registryProject?.id)).toEqual(['rp-own', 'rp-foreign', 'rp-global', undefined]);
    });

    it('evaluates a non-lowering grant policy per joined row', async () => {
        const actor = createScopedActor({
            realmId: 'realm-1',
            realmScope: 'any',
            policy: (attributes) => attributes.name !== 'global',
        });
        const query = await decodeQuery({ include: 'registryProject' }, { schema: nodeSchema, actor });

        const rows = await redactUnreachedRelations(nodes(), query, nodeSchema, actor);

        expect(rows.map((row) => row.registryProject?.id)).toEqual(['rp-own', 'rp-foreign', undefined, undefined]);
    });

    it('narrows a nested hop behind an ungated relation', async () => {
        const actor = createScopedActor({ realmId: 'realm-1', realmScope: 'own' });
        const query = await decodeQuery({ include: 'node.registryProject' }, { schema: projectNodeSchema, actor });
        const rows = nodes().map((node) => ({ id: `pn-${node.id}`, node }));

        await redactUnreachedRelations(rows, query, projectNodeSchema, actor);

        expect(rows.map((row) => row.node.id)).toEqual(['n-own', 'n-foreign', 'n-global', 'n-none']);
        expect(rows.map((row) => row.node.registryProject?.id)).toEqual(['rp-own', undefined, undefined, undefined]);
    });

    it('trims the columns loaded only for the check', async () => {
        const actor = createScopedActor({ realmId: 'realm-1', realmScope: 'own' });
        const query = await decodeQuery({ fields: 'registryProject.name' }, { schema: nodeSchema, actor });

        const rows = await redactUnreachedRelations(nodes(), query, nodeSchema, actor);

        expect(rows[0]!.registryProject).toEqual({ name: 'own' });
    });

    // A dotted field through the registry project selects that project's
    // default columns (rapiq), its realm included, so an own-realm project
    // passed through survives the check and a foreign one does not.
    it('narrows a registry project a dotted field passes through', async () => {
        const actor = createScopedActor({ realmId: 'realm-1', realmScope: 'own' });
        const query = await decodeQuery({ fields: 'registryProject.registry.host' }, { schema: nodeSchema, actor });

        expect(query.fields.value.map((f) => f.name)).toContain('registryProject.realmId');

        const rows = await redactUnreachedRelations([
            {
                id: 'n-own',
                registryProject: {
                    id: 'rp-own', 
                    realmId: 'realm-1', 
                    name: 'own', 
                    registry: { host: 'own.example' },
                },
            },
            {
                id: 'n-foreign',
                registryProject: {
                    id: 'rp-foreign', 
                    realmId: 'realm-2', 
                    name: 'foreign', 
                    registry: { host: 'foreign.example' },
                },
            },
        ], query, nodeSchema, actor);

        expect(rows[0]!.registryProject).toMatchObject({ registry: { host: 'own.example' } });
        expect(rows[1]).not.toHaveProperty('registryProject');
    });

    it('treats a joined row without its realm column as unreached', async () => {
        const actor = createScopedActor({ realmId: 'realm-1', realmScope: 'own' });
        const query = await decodeQuery({ include: 'registryProject' }, { schema: nodeSchema, actor });

        const rows = await redactUnreachedRelations([{ id: 'n', registryProject: { id: 'rp', name: 'x' } }], query, nodeSchema, actor);

        expect(rows[0]).not.toHaveProperty('registryProject');
    });
});
