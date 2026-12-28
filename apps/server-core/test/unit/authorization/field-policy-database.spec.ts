/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { randomUUID } from 'node:crypto';
import type { AuthorizationPolicy, RealmScope } from '@authup/access';
import { appendQueryConditions, createAuthorizationEvaluator } from '@authup/access';
import { AnalysisNodeApprovalStatus } from '@privateaim/core-kit';
import { EntityNotFoundError, PermissionDeniedError } from '@privateaim/errors';
import type { ActorContext } from '@privateaim/server-kit';
import { findManyScoped, scopeReadQuery } from '@privateaim/server-kit';
import { eq } from '@rapiq/core';
import type { DataSource } from 'typeorm';
import {
    afterAll,
    beforeAll,
    describe,
    expect,
    it,
} from 'vitest';
import {
    AnalysisEntity,
    AnalysisNodeEntity,
    NodeEntity,
    ProjectEntity,
    RegistryEntity,
    RegistryProjectEntity,
} from '../../../src/adapters/database/index.ts';
import { DatabaseInjectionKey } from '../../../src/app/modules/database/index.ts';
import { analysisSchema } from '../../../src/core/entities/analysis/schema.ts';
import { registryProjectSchema } from '../../../src/core/entities/registry-project/schema.ts';
import { RegistryProjectService } from '../../../src/core/entities/registry-project/index.ts';
import { decodeQuery } from '../../../src/core/query/index.ts';
import { AnalysisReachService } from '../../../src/core/services/analysis-reach/index.ts';
import { createTestDatabaseApplication } from '../../app';

// An attribute-names policy decides the fields a row shows, not whether the
// row is read. The database is needed: the in-memory fake ignores projections.

const OWN_REALM = randomUUID();
const FOREIGN_REALM = randomUUID();

type GrantInput = { scope: `${RealmScope}`, policy?: AuthorizationPolicy };

/** authup's own evaluator, for a user holding `name` once per grant. */
async function createActor(name: string, grants: GrantInput[]): Promise<ActorContext> {
    const identity = {
        id: randomUUID(),
        type: 'user' as const,
        realmId: OWN_REALM,
        realmName: 'own',
    };

    return {
        identity,
        realm: { id: OWN_REALM, name: 'own' },
        permissionEvaluator: await createAuthorizationEvaluator({
            catalog: {
                permissions: [{
                    name,
                    realmId: null,
                    clientId: null,
                    decisionStrategy: null,
                    policies: ['binding'],
                }],
                policies: {
                    binding: { type: 'permissionBinding' },
                    ...Object.fromEntries(grants.flatMap(({ policy }, index) => (policy ? [[`grant-${index}`, policy]] : []))),
                },
            },
            identity,
            grants: grants.map(({ scope, policy }, index) => ({
                name,
                realm_scope: scope,
                ...(policy ? { policies: [`grant-${index}`] } : {}),
            })),
        }),
    };
}

const withhold = (...names: string[]): AuthorizationPolicy => ({
    type: 'attributeNames', 
    invert: true, 
    names, 
});

describe('attribute-names policies on a read', () => {
    const suite = createTestDatabaseApplication();
    let dataSource: DataSource;

    beforeAll(async () => {
        await suite.setup();
        dataSource = suite.dataSource;
    }, 120_000);

    afterAll(async () => {
        await suite.teardown();
    });

    describe('registry projects (scopeReadQuery)', () => {
        const NAME = 'registry_project_read';

        let registryId: string;
        let own: RegistryProjectEntity;
        let foreign: RegistryProjectEntity;
        let service: RegistryProjectService;

        const list = (actor: ActorContext, query: Record<string, any> = {}) => service.getMany({
            ...query,
            filter: { registryId, ...query.filter },
        }, actor);

        beforeAll(async () => {
            const registries = dataSource.getRepository(RegistryEntity);
            const registry = await registries.save(registries.create({
                name: `registry-${randomUUID().slice(0, 8)}`,
                host: `${randomUUID().slice(0, 8)}.example.com`,
            }));

            registryId = registry.id;

            const projects = dataSource.getRepository(RegistryProjectEntity);
            const seed = (realmId: string) => projects.save(projects.create({
                name: `project-${randomUUID().slice(0, 8)}`,
                type: 'default',
                externalName: randomUUID().replaceAll('-', ''),
                accountName: 'robot',
                registryId,
                realmId,
            }));

            own = await seed(OWN_REALM);
            foreign = await seed(FOREIGN_REALM);
            service = new RegistryProjectService({ repository: suite.container.resolve(DatabaseInjectionKey.RegistryProjectRepository) });
        });

        it('shows every reached row without the withheld field, and counts them', async () => {
            const { data, meta } = await list(await createActor(NAME, [{ scope: 'any', policy: withhold('accountName') }]));

            expect(data.map((row) => row.id).sort()).toEqual([own.id, foreign.id].sort());
            expect(meta.total).toBe(2);

            for (const row of data) {
                expect(row.accountName).toBeUndefined();
                expect(row.name).toBeDefined();
            }
        });

        it('still narrows the rows to the realm scope, with an exact total', async () => {
            const { data, meta } = await list(await createActor(NAME, [{ scope: 'own', policy: withhold('accountName') }]));

            expect(data.map((row) => row.id)).toEqual([own.id]);
            expect(meta.total).toBe(1);
        });

        it('shows a field another grant allows only on the rows that grant reaches', async () => {
            const { data } = await list(await createActor(NAME, [
                { scope: 'any', policy: withhold('accountName') },
                { scope: 'own' },
            ]));

            expect(data.find((row) => row.id === own.id)?.accountName).toBe('robot');

            const other = data.find((row) => row.id === foreign.id);

            expect(other).toBeDefined();
            expect(other?.accountName).toBeUndefined();
        });

        it('reaches no row when a filter or sort key is withheld', async () => {
            const actor = await createActor(NAME, [{ scope: 'any', policy: withhold('name') }]);

            expect((await list(actor)).data).toHaveLength(2);

            const filtered = await list(actor, { filter: { name: own.name } });

            expect(filtered.data).toEqual([]);
            expect(filtered.meta.total).toBe(0);
        });

        it('answers a record read like the list, with and without a query', async () => {
            const actor = await createActor(NAME, [{ scope: 'own', policy: withhold('accountName') }]);

            for (const query of [undefined, { fields: 'id,name,accountName' }]) {
                const row = await service.getOne(own.id, actor, query);

                expect(row.name).toBe(own.name);
                expect(row.accountName).toBeUndefined();
            }

            await expect(service.getOne(foreign.id, actor)).rejects.toThrow(EntityNotFoundError);
        });

        it('reads a record by its address when the grant withholds the id', async () => {
            const actor = await createActor(NAME, [{ scope: 'own', policy: withhold('id') }]);
            const row = await service.getOne(own.id, actor);

            expect(row.name).toBe(own.name);
            expect(row.id).toBeUndefined();

            // As a filter key it reaches no row.
            expect((await list(actor, { filter: { id: own.id } })).data).toEqual([]);
            await expect(service.getOne(foreign.id, actor)).rejects.toThrow(EntityNotFoundError);
        });

        it('refuses the secret of a row that shows no id', async () => {
            const projects = dataSource.getRepository(RegistryProjectEntity);

            await projects.update({ registryId }, { accountSecret: 'top-secret' });

            try {
                const everything = await createActor(NAME, [{ scope: 'any' }]);
                const withoutId = await createActor(NAME, [{ scope: 'any', policy: withhold('id') }]);

                for (const fields of ['realmId,accountSecret', 'accountSecret']) {
                    for (const actor of [everything, withoutId]) {
                        await expect(list(actor, { fields })).rejects.toThrow(PermissionDeniedError);
                        await expect(service.getOne(own.id, actor, { fields })).rejects.toThrow(PermissionDeniedError);
                    }
                }
            } finally {
                await projects.update({ registryId }, { accountSecret: null });
            }
        });

        it('keeps a grant without such a policy as it is', async () => {
            const { data } = await list(await createActor(NAME, [{ scope: 'any' }]));

            expect(data.every((row) => row.accountName === 'robot')).toBe(true);
        });

        it('settles the policy before the read, so no row is evaluated', async () => {
            const actor = await createActor(NAME, [{ scope: 'any', policy: withhold('accountName') }]);
            const query = await decodeQuery({ filter: { registryId } }, { schema: registryProjectSchema });
            const scope = await scopeReadQuery(query, actor, { names: [NAME], schema: registryProjectSchema });

            expect(scope.post).toBe(false);

            const { data } = await findManyScoped(suite.container.resolve(DatabaseInjectionKey.RegistryProjectRepository), scope, actor);

            expect(data).toHaveLength(2);
        });
    });

    describe('analyses (AnalysisReachService)', () => {
        const NAME = 'analysis_read';
        const TARGET = { analysisPath: '', analysisIdAttributeName: 'id' };

        let projectId: string;
        let own: AnalysisEntity;
        let foreign: AnalysisEntity;
        let joined: AnalysisEntity;
        let reach: AnalysisReachService;

        const read = async (actor: ActorContext, input: Record<string, any> = {}, id?: string) => {
            const query = await decodeQuery(
                { ...input, filter: { projectId, ...input.filter } },
                { schema: analysisSchema },
            );
            const resolved = await reach.resolve(actor, TARGET, { names: [NAME], query });

            return reach.findMany(
                suite.container.resolve(DatabaseInjectionKey.AnalysisRepository),
                id ? appendQueryConditions(query, eq('id', id)) : query,
                resolved,
            );
        };

        beforeAll(async () => {
            const { container } = suite;
            const projects = dataSource.getRepository(ProjectEntity);
            const project = await projects.save(projects.create({ name: `project-${randomUUID().slice(0, 8)}`, realmId: OWN_REALM }));

            projectId = project.id;

            const analyses = dataSource.getRepository(AnalysisEntity);
            const seed = (realmId: string) => analyses.save(analyses.create({
                name: `analysis-${randomUUID().slice(0, 8)}`,
                description: 'secret plan',
                realmId,
                projectId,
            }));

            own = await seed(OWN_REALM);
            foreign = await seed(FOREIGN_REALM);
            joined = await seed(FOREIGN_REALM);

            const nodes = dataSource.getRepository(NodeEntity);
            const node = await nodes.save(nodes.create({ name: `node-${randomUUID().slice(0, 8)}`, realmId: OWN_REALM }));
            const analysisNodes = dataSource.getRepository(AnalysisNodeEntity);

            await analysisNodes.save(analysisNodes.create({
                analysisId: joined.id,
                analysisRealmId: FOREIGN_REALM,
                nodeId: node.id,
                nodeRealmId: OWN_REALM,
                approvalStatus: AnalysisNodeApprovalStatus.APPROVED,
            }));

            reach = new AnalysisReachService({
                analysisNodeRepository: container.resolve(DatabaseInjectionKey.AnalysisNodeRepository),
                analysisRepository: container.resolve(DatabaseInjectionKey.AnalysisRepository),
                nodeRepository: container.resolve(DatabaseInjectionKey.NodeRepository),
            });
        });

        it('withholds the field on granted analyses, never on those a node of the realm takes part in', async () => {
            const { data, meta } = await read(await createActor(NAME, [{ scope: 'any', policy: withhold('description') }]));
            const description = (id: string) => data.find((row) => row.id === id)?.description;

            expect(data.map((row) => row.id).sort()).toEqual([own.id, foreign.id, joined.id].sort());
            expect(meta.total).toBe(3);
            expect(description(own.id)).toBeUndefined();
            expect(description(foreign.id)).toBeUndefined();
            expect(description(joined.id)).toBe('secret plan');
        });

        it('keeps the realm scope of the grant', async () => {
            const { data, meta } = await read(await createActor(NAME, [{ scope: 'own', policy: withhold('description') }]));

            expect(data.map((row) => row.id).sort()).toEqual([own.id, joined.id].sort());
            expect(meta.total).toBe(2);
        });

        it('leaves participation alone when a filter key is withheld', async () => {
            const actor = await createActor(NAME, [{ scope: 'any', policy: withhold('name') }]);

            expect((await read(actor, { filter: { name: own.name } })).data).toEqual([]);
            expect((await read(actor, { filter: { name: joined.name } })).data.map((row) => row.id)).toEqual([joined.id]);
        });

        it('answers a record read like the list', async () => {
            const { data: [row] } = await read(await createActor(NAME, [{ scope: 'any', policy: withhold('description') }]), {}, foreign.id);

            expect(row.name).toBe(foreign.name);
            expect(row.description).toBeUndefined();
        });

        it('reaches nothing for a related entity, whose rows show no field the policy names', async () => {
            const actor = await createActor(NAME, [{ scope: 'any', policy: withhold('description') }]);
            const resolved = await reach.resolve(actor, { analysisPath: 'analysis', analysisIdAttributeName: 'analysisId' }, { names: [NAME] });

            expect(resolved.kind).toBe('post');
        });
    });
});
