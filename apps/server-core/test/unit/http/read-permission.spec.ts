/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { PermissionName } from '@privateaim/kit';
import { createRestrictedAccessToken } from '@privateaim/server-test-kit';
import {
    afterAll,
    beforeAll,
    describe,
    expect,
    it,
} from 'vitest';
import { createTestApplication } from '../../app';

/**
 * The global catalogs and the analyses are readable only with a read grant (or one of the
 * entity's write/manage grants); a logged-in caller without one gets 403.
 */
describe('read permission on global catalogs', () => {
    const suite = createTestApplication();
    let baseURL: string;

    beforeAll(async () => {
        await suite.setup();
        baseURL = suite.client.getBaseURL().replace(/\/+$/, '');
    });

    afterAll(async () => {
        await suite.teardown();
    });

    const status = async (path: string, token: string) => {
        const response = await fetch(`${baseURL}${path}`, { headers: { authorization: `Bearer ${token}` } });

        return response.status;
    };

    it.each([
        ['/nodes', PermissionName.NODE_READ],
        // Node components are read like the nodes they belong to.
        ['/node-components', PermissionName.NODE_READ],
        ['/node-components?include=node', PermissionName.NODE_READ],
        ['/master-images', PermissionName.MASTER_IMAGE_READ],
        ['/master-image-groups', PermissionName.MASTER_IMAGE_GROUP_READ],
        ['/registries', PermissionName.REGISTRY_READ],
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
        ['/analysis-node-events', PermissionName.ANALYSIS_READ],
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

    // An include must not reach an entity its direct read would refuse.
    it.each([
        ['/nodes?include=registry', [PermissionName.NODE_READ], PermissionName.REGISTRY_READ],
        ['/nodes?include=registryProject', [PermissionName.NODE_READ], PermissionName.REGISTRY_PROJECT_READ],
        ['/registry-projects?include=registry', [PermissionName.REGISTRY_PROJECT_READ], PermissionName.REGISTRY_READ],
        ['/node-components?include=node.registry', [PermissionName.NODE_READ], PermissionName.REGISTRY_READ],
        ['/node-components?include=node.registryProject', [PermissionName.NODE_READ], PermissionName.REGISTRY_PROJECT_READ],
        // A dotted field is joined and selected without an include.
        ['/nodes?fields=registry.name', [PermissionName.NODE_READ], PermissionName.REGISTRY_READ],
        ['/nodes?fields=registryProject.accountName', [PermissionName.NODE_READ], PermissionName.REGISTRY_PROJECT_READ],
        ['/node-components?fields=node.registry.name', [PermissionName.NODE_READ], PermissionName.REGISTRY_READ],
        [
            '/nodes?include=registryProject.registry',
            [PermissionName.NODE_READ, PermissionName.REGISTRY_PROJECT_READ],
            PermissionName.REGISTRY_READ,
        ],
    ])('GET %s requires the related read permission', async (path, basePermissions, relatedPermission) => {
        expect(await status(path, await createRestrictedAccessToken(basePermissions))).toBe(403);
        expect(await status(path, await createRestrictedAccessToken([...basePermissions, relatedPermission]))).toBe(200);
    });

    // Filters and sorts never traverse into registry data (the schemas set
    // `filters.relations` / `sorts.relations` to []), so a filter- or sort-only
    // path is dropped rather than refused, and the base read grant suffices.
    it.each([
        ['/nodes?filter[registry.name]=x', PermissionName.NODE_READ],
        ['/nodes?filter[registryProject.name]=x&sort=-registryProject.createdAt', PermissionName.NODE_READ],
        ['/registry-projects?filter[registry.name]=x', PermissionName.REGISTRY_PROJECT_READ],
        ['/node-components?filter[node.registry.name]=x', PermissionName.NODE_READ],
    ])('GET %s does not traverse into the registry', async (path, permissionName) => {
        expect(await status(path, await createRestrictedAccessToken([permissionName]))).toBe(200);
    });

    // A relation the node-component read does not map is refused for every grant.
    it('GET /node-components refuses an unmapped nested include', async () => {
        const token = await createRestrictedAccessToken([
            PermissionName.NODE_READ,
            PermissionName.REGISTRY_READ,
            PermissionName.REGISTRY_PROJECT_READ,
        ]);

        expect(await status('/node-components?include=node.registryProject.registry', token)).toBe(403);
    });

    // The node junctions check no registry grant, so nothing behind the node is reachable.
    it.each([
        '/project-nodes?include=node.registry',
        '/project-nodes?fields=node.registry.name',
        '/analysis-nodes?include=node.registryProject',
        '/analysis-nodes?fields=node.registry.name',
        '/analysis-node-events?include=node.registry',
        '/analysis-node-events?fields=node.registryProject.name',
    ])('GET %s refuses registry data behind the node', async (path) => {
        const token = await createRestrictedAccessToken([
            PermissionName.ANALYSIS_READ,
            PermissionName.NODE_READ,
            PermissionName.REGISTRY_READ,
            PermissionName.REGISTRY_PROJECT_READ,
        ]);

        expect(await status(path, token)).toBe(403);
        expect(await status(path.replace(/node\.registry(Project)?/, 'node'), token)).toBe(200);
    });

    it.each([
        '/registry-projects/not-a-uuid',
        '/registry-projects?filter[id]=not-a-uuid',
    ])('GET %s answers 400 for a malformed id', async (path) => {
        expect(await status(path, await createRestrictedAccessToken([PermissionName.REGISTRY_PROJECT_READ]))).toBe(400);
    });
});
