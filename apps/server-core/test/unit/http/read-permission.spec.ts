/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { randomUUID } from 'node:crypto';
import { faker } from '@faker-js/faker';
import { NodeType } from '@privateaim/core-kit';
import { PermissionName } from '@privateaim/kit';
import { createRestrictedAccessToken } from '@privateaim/server-test-kit';
import {
    afterAll,
    beforeAll,
    describe,
    expect,
    it,
} from 'vitest';
import { NodeComponentEntity, RegistryProjectEntity } from '../../../src/adapters/database/entities/index.ts';
import { createTestApplication } from '../../app';
import { createTestProject } from '../../utils/domains';

/**
 * The global catalogs and the analyses are readable only with a read grant (or one of the
 * entity's write/manage grants); a logged-in caller without one gets 403.
 */
describe('read permission on global catalogs', () => {
    const suite = createTestApplication();
    let baseURL: string;
    let nodeId: string;
    let foreignNodeId: string;
    const foreignRealmId = randomUUID();

    // Selects the rows of this suite, per collection. Suites on the same vitest
    // worker share a database, and their rows may fill the first page.
    let ownRows: Record<string, string>;

    beforeAll(async () => {
        await suite.setup();
        baseURL = suite.client.getBaseURL().replace(/\/+$/, '');

        // A node attached to a registry (connecting provisions its registry
        // project), with a project-node, an analysis-node, an analysis-node
        // event and a component over it, so the join checks see rows.
        const { client } = suite;
        const { data: registry } = await client.registry.create({
            name: faker.string.alpha({ length: 16, casing: 'lower' }),
            host: faker.internet.domainName(),
        });
        const { data: node } = await client.node.create({
            name: faker.string.alpha({ length: 16, casing: 'lower' }),
            type: NodeType.AGGREGATOR,
            registryId: registry.id,
        });
        const { data: project } = await client.project.create(createTestProject());

        await client.projectNode.create({ nodeId: node.id, projectId: project.id });

        nodeId = node.id;

        // A second node whose registry project lives in a foreign realm.
        const { data: foreignNode } = await client.node.create({
            name: faker.string.alpha({ length: 16, casing: 'lower' }),
            registryId: registry.id,
        });

        await client.projectNode.create({ nodeId: foreignNode.id, projectId: project.id });
        await suite.dataSource.getRepository(RegistryProjectEntity).update(
            { id: foreignNode.registryProjectId! },
            { realmId: foreignRealmId },
        );
        foreignNodeId = foreignNode.id;

        const { data: analysis } = await client.analysis.create({ projectId: project.id });

        await client.analysisNode.create({ analysisId: analysis.id, nodeId: node.id });

        ownRows = {
            '/nodes': `filter[id]=${node.id},${foreignNode.id}`,
            '/node-components': `filter[nodeId]=${node.id}`,
            '/project-nodes': `filter[projectId]=${project.id}`,
            '/analysis-nodes': `filter[analysisId]=${analysis.id}`,
            '/registry-projects': `filter[registryId]=${registry.id}`,
        };

        await suite.dataSource.getRepository(NodeComponentEntity).save({
            nodeId: node.id,
            name: 'storage',
            status: 'ok',
            reportedAt: new Date().toISOString(),
        });
    });

    afterAll(async () => {
        await suite.teardown();
    });

    const status = async (path: string, token: string) => {
        const response = await fetch(`${baseURL}${path}`, { headers: { authorization: `Bearer ${token}` } });

        return response.status;
    };

    type Grant = string | { name: string, realmScope: 'any' };

    const anyRealm = (name: string): Grant => ({ name, realmScope: 'any' });

    const read = async (path: string, token: string) => {
        const [collection] = path.split('?');
        const response = await fetch(`${baseURL}${path}&${ownRows[collection!]}`, { headers: { authorization: `Bearer ${token}` } });
        const body = response.ok ? await response.json() as { data: Record<string, any>[] } : undefined;

        return { status: response.status, rows: body?.data ?? [] };
    };

    const isJoined = (row: Record<string, any>, relation: string) => {
        let value: unknown = row;

        for (const segment of relation.split('.')) {
            if (!value || typeof value !== 'object') {
                return false;
            }

            value = (value as Record<string, unknown>)[segment];
        }

        return !!value && typeof value === 'object';
    };

    it.each([
        ['/nodes', PermissionName.NODE_READ],
        // Node components are read like the nodes they belong to.
        ['/node-components', PermissionName.NODE_READ],
        ['/node-components?include=node', PermissionName.NODE_READ],
        ['/master-images', PermissionName.MASTER_IMAGE_READ],
        ['/master-image-groups', PermissionName.MASTER_IMAGE_GROUP_READ],
        ['/registries', PermissionName.REGISTRY_READ],
        ['/registries', PermissionName.REGISTRY_PROJECT_MANAGE],
        // Reach-scoped (plan 021): the grant's realm scope is lowered into the query.
        ['/analyses', PermissionName.ANALYSIS_READ],
        ['/analysis-nodes', PermissionName.ANALYSIS_READ],
        // The analysis family is narrowed through its `analysis` relation (and, for
        // files, `analysisBucket.type`); an own-realm grant makes those joins run.
        ['/analysis-nodes?include=analysis', PermissionName.ANALYSIS_READ],
        ['/analysis-buckets', PermissionName.ANALYSIS_READ],
        ['/analysis-buckets?include=analysis', PermissionName.ANALYSIS_READ],
        ['/analysis-bucket-files', PermissionName.ANALYSIS_READ],
        ['/analysis-bucket-files?include=analysisBucket', PermissionName.ANALYSIS_READ],
        // A sparse fieldset without `id` must survive the reach join (paged DISTINCT-ids query).
        ['/analysis-bucket-files?fields=path', PermissionName.ANALYSIS_READ],
        ['/analysis-nodes?fields=approvalStatus', PermissionName.ANALYSIS_READ],
        // ... and so must one sorted by a column it omits (the DISTINCT query orders by it).
        ['/analysis-bucket-files?fields=path&sort=-createdAt&page[limit]=10', PermissionName.ANALYSIS_READ],
        ['/analysis-nodes?fields=approvalStatus&sort=createdAt&page[limit]=10', PermissionName.ANALYSIS_READ],
    ])('GET %s requires %s', async (path, permissionName) => {
        expect(await status(path, await createRestrictedAccessToken([]))).toBe(403);
        expect(await status(path, await createRestrictedAccessToken([permissionName]))).toBe(200);
    });

    // A relation (include or dotted field) to a type the caller may not read
    // is stripped from the query; the read itself still answers 200. Every
    // path reads seeded rows, so neither half passes on an empty list.
    const relationCases: [string, Grant[], Grant, string][] = [
        ['/nodes?include=registry', [PermissionName.NODE_READ], PermissionName.REGISTRY_READ, 'registry'],
        ['/nodes?fields=registry.name', [PermissionName.NODE_READ], PermissionName.REGISTRY_READ, 'registry'],
        ['/nodes?include=registryProject', [PermissionName.NODE_READ], anyRealm(PermissionName.REGISTRY_PROJECT_READ), 'registryProject'],
        ['/nodes?fields=registryProject.name', [PermissionName.NODE_READ], anyRealm(PermissionName.REGISTRY_PROJECT_READ), 'registryProject'],
        ['/registry-projects?include=registry', [PermissionName.REGISTRY_PROJECT_READ], PermissionName.REGISTRY_READ, 'registry'],
        [
            '/nodes?include=registryProject.registry',
            [PermissionName.NODE_READ, anyRealm(PermissionName.REGISTRY_PROJECT_READ)],
            PermissionName.REGISTRY_READ,
            'registryProject.registry',
        ],
        ['/project-nodes?include=node.registry', [], PermissionName.REGISTRY_READ, 'node.registry'],
        ['/project-nodes?fields=node.registry.name', [], PermissionName.REGISTRY_READ, 'node.registry'],
        ['/node-components?include=node.registry', [PermissionName.NODE_READ], PermissionName.REGISTRY_READ, 'node.registry'],
        ['/node-components?include=node.registryProject', [PermissionName.NODE_READ], anyRealm(PermissionName.REGISTRY_PROJECT_READ), 'node.registryProject'],
        ['/node-components?fields=node.registry.name', [PermissionName.NODE_READ], PermissionName.REGISTRY_READ, 'node.registry'],
        ['/analysis-nodes?include=node.registryProject', [PermissionName.ANALYSIS_READ], anyRealm(PermissionName.REGISTRY_PROJECT_READ), 'node.registryProject'],
        ['/analysis-nodes?fields=node.registryProject.name', [PermissionName.ANALYSIS_READ], anyRealm(PermissionName.REGISTRY_PROJECT_READ), 'node.registryProject'],
    ];

    it.each(relationCases)('GET %s joins the relation only with its read permission', async (path, basePermissions, relatedPermission, relation) => {
        const denied = await read(path, await createRestrictedAccessToken(basePermissions));

        expect(denied.status).toBe(200);
        expect(denied.rows.length).toBeGreaterThan(0);
        expect(denied.rows.filter((row) => isJoined(row, relation))).toEqual([]);

        const granted = await read(path, await createRestrictedAccessToken([...basePermissions, relatedPermission]));

        expect(granted.status).toBe(200);
        expect(granted.rows.some((row) => isJoined(row, relation))).toBe(true);
    });

    // A registry project joined onto another read is narrowed to the caller's
    // reach after the fetch, as /registry-projects narrows its own rows: an
    // own-realm grant (Authup's default scope) keeps its realm's project and
    // loses the foreign one, a grant reaching every realm keeps both.
    it.each([
        ['/nodes?include=registryProject', [PermissionName.NODE_READ], 'registryProject', (row: Record<string, any>) => row.id],
        ['/nodes?fields=id,registryProject.name', [PermissionName.NODE_READ], 'registryProject', (row: Record<string, any>) => row.id],
        ['/project-nodes?include=node.registryProject', [], 'node.registryProject', (row: Record<string, any>) => row.nodeId],
        [
            '/nodes?fields=id,registryProject.registry.host',
            [PermissionName.NODE_READ, PermissionName.REGISTRY_READ],
            'registryProject.registry',
            (row: Record<string, any>) => row.id,
        ],
    ])('GET %s narrows joined registry projects to the caller\'s reach', async (path, basePermissions, relation, nodeIdOf) => {
        const own = await read(path, await createRestrictedAccessToken([...basePermissions, PermissionName.REGISTRY_PROJECT_READ]));
        const ownJoined = (id: string) => own.rows.filter((row) => nodeIdOf(row) === id).map((row) => isJoined(row, relation));

        expect(own.status).toBe(200);
        expect(ownJoined(nodeId)).toEqual([true]);
        expect(ownJoined(foreignNodeId)).toEqual([false]);
        expect(JSON.stringify(own.rows)).not.toContain(foreignRealmId);

        const any = await read(path, await createRestrictedAccessToken([...basePermissions, anyRealm(PermissionName.REGISTRY_PROJECT_READ)]));
        const anyJoined = (id: string) => any.rows.filter((row) => nodeIdOf(row) === id).map((row) => isJoined(row, relation));

        expect(any.status).toBe(200);
        expect(anyJoined(nodeId)).toEqual([true]);
        expect(anyJoined(foreignNodeId)).toEqual([true]);
    });

    // The strip removes only the relation: the root columns are those a
    // granted caller gets for the same selection.
    it.each([
        ['/nodes?fields=registry.name', ['name', 'registryId']],
        ['/nodes?fields=id,registry.name', ['id']],
    ])('GET %s answers the granted root columns without the relation', async (path, rootColumns) => {
        const denied = await read(path, await createRestrictedAccessToken([PermissionName.NODE_READ]));
        const granted = await read(path, await createRestrictedAccessToken([PermissionName.NODE_READ, PermissionName.REGISTRY_READ]));
        const deniedRow = denied.rows.find((row) => row.id === nodeId)!;
        const grantedRow = granted.rows.find((row) => row.id === nodeId)!;

        expect(denied.status).toBe(200);
        expect(deniedRow).not.toHaveProperty('registry');
        expect(grantedRow.registry).toEqual({ name: expect.any(String) });
        expect(Object.keys(deniedRow).sort()).toEqual(Object.keys(grantedRow).filter((key) => key !== 'registry').sort());
        expect(Object.keys(deniedRow)).toEqual(expect.arrayContaining(rootColumns));
    });

    it('GET /nodes?fields=id,registryProject.name answers only the requested columns', async () => {
        const own = await read('/nodes?fields=id,registryProject.name', await createRestrictedAccessToken([
            PermissionName.NODE_READ,
            PermissionName.REGISTRY_PROJECT_READ,
        ]));
        const [row] = own.rows.filter((item) => item.id === nodeId);

        expect(Object.keys(row!.registryProject).sort()).toEqual(['name']);
    });

    // Filters and sorts never traverse into registry data (the schemas set
    // `filters.relations` / `sorts.relations` to []), so a filter- or sort-only
    // path is dropped, and the base read grant suffices.
    it.each([
        ['/nodes?filter[registry.name]=x', PermissionName.NODE_READ],
        ['/nodes?filter[registryProject.name]=x&sort=-registryProject.createdAt', PermissionName.NODE_READ],
        ['/registry-projects?filter[registry.name]=x', PermissionName.REGISTRY_PROJECT_READ],
        ['/node-components?filter[node.registry.name]=x', PermissionName.NODE_READ],
    ])('GET %s does not traverse into the registry', async (path, permissionName) => {
        expect(await status(path, await createRestrictedAccessToken([permissionName]))).toBe(200);
    });

    it.each([
        '/registry-projects/not-a-uuid',
        '/registry-projects?filter[id]=not-a-uuid',
    ])('GET %s answers 400 for a malformed id', async (path) => {
        expect(await status(path, await createRestrictedAccessToken([PermissionName.REGISTRY_PROJECT_READ]))).toBe(400);
    });
});
