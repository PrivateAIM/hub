/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { randomUUID } from 'node:crypto';
import { BuiltInPolicyType, PermissionError } from '@authup/access';
import type { Node, RegistryProject } from '@privateaim/core-kit';
import { RegistryProjectType } from '@privateaim/core-kit';
import { EntityNotFoundError } from '@privateaim/errors';
import { PermissionName } from '@privateaim/kit';
import {
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import { NodeService } from '../../../../../src/core/entities/node/service.ts';
import {
    createAllowAllActor,
    createDenyAllActor,
    createScopedActor,
} from '@privateaim/server-test-kit';
import { FakeNodeRepository } from './fake-repository.ts';
import { FakeRegistryManager } from './fake-registry-manager.ts';

const READ_PERMISSIONS = [
    PermissionName.NODE_READ,
    PermissionName.NODE_CREATE,
    PermissionName.NODE_UPDATE,
    PermissionName.NODE_DELETE,
];

function createTestNode(overrides?: Partial<Node>): Node {
    return {
        id: randomUUID(),
        name: 'test-node',
        hidden: false,
        type: 'default',
        externalName: null,
        publicKey: null,
        online: false,
        registryId: null,
        registryProjectId: null,
        robotId: null,
        clientId: null,
        realmId: 'realm-1',
        createdAt: new Date(),
        updatedAt: new Date(),
        ...overrides,
    } as Node;
}

function createTestRegistryProject(overrides?: Partial<RegistryProject>): RegistryProject {
    return {
        id: randomUUID(),
        name: 'test-project',
        type: RegistryProjectType.NODE,
        public: false,
        externalName: 'extname',
        externalId: null,
        accountId: null,
        accountName: null,
        accountSecret: null,
        webhookName: null,
        webhookExists: null,
        registryId: randomUUID(),
        realmId: 'realm-1',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ...overrides,
    } as RegistryProject;
}


// Registry projects are joined only for a grant reaching every realm.
function withUnboundedReach<T extends { permissionEvaluator: { setCompileResult(result: { verdict: 'allow' }): void } }>(actor: T): T {
    actor.permissionEvaluator.setCompileResult({ verdict: 'allow' });

    return actor;
}

describe('NodeService', () => {
    let repository: FakeNodeRepository;
    let registryManager: FakeRegistryManager;
    let service: NodeService;

    beforeEach(() => {
        repository = new FakeNodeRepository();
        registryManager = new FakeRegistryManager();
        service = new NodeService({ repository, registryManager });
    });

    describe('getMany', () => {
        it('should return paginated results', async () => {
            repository.seed([
                createTestNode({ id: 'n-1' }),
                createTestNode({ id: 'n-2' }),
            ]);

            const actor = createAllowAllActor();
            const result = await service.getMany({}, actor);

            expect(result.data).toHaveLength(2);
            expect(result.meta.total).toBe(2);
            expect(actor.permissionEvaluator.preEvaluateOneOfCalls[0]).toEqual({ name: READ_PERMISSIONS });
            expect(actor.permissionEvaluator.compileCalls).toHaveLength(0);
        });

        it('should list nodes from every realm, not just the actor realm', async () => {
            repository.seed([
                createTestNode({ id: 'n-1', realmId: 'realm-1' }),
                createTestNode({ id: 'n-2', realmId: 'realm-2' }),
            ]);

            const result = await service.getMany({}, createAllowAllActor());

            expect(result.data).toHaveLength(2);
        });

        it('should reject without a read permission', async () => {
            await expect(service.getMany({}, createDenyAllActor())).rejects.toThrow(PermissionError);
            expect(repository.findManyCalls).toHaveLength(0);
        });

        describe('registry traversal without an include', () => {
            function denyingRegistryReads() {
                const actor = createAllowAllActor('realm-1');

                actor.permissionEvaluator.setBehavior(({ method, ctx }) => {
                    const names = Array.isArray(ctx.name) ? ctx.name : [ctx.name];

                    if (
                        method === 'preEvaluateOneOf' &&
                        (names.includes(PermissionName.REGISTRY_READ) || names.includes(PermissionName.REGISTRY_PROJECT_READ))
                    ) {
                        throw PermissionError.deniedAll(names);
                    }
                });

                return actor;
            }

            beforeEach(() => {
                repository.seed([
                    createTestNode({
                        id: 'n-1',
                        name: 'a',
                        registry: { name: 'secret-registry' },
                        registryProject: { name: 'secret-project' },
                    } as Partial<Node>),
                    createTestNode({
                        id: 'n-2',
                        name: 'b',
                        registry: { name: 'other-registry' },
                        registryProject: { name: 'other-project' },
                    } as Partial<Node>),
                ]);
            });

            // Membership must not reveal a registry (project) name to a caller
            // that cannot read registries: the filter never reaches the query.
            it.each([
                { 'registry.name': 'secret-registry' },
                { 'registryProject.name': 'secret-project' },
                { 'registryProject.registry.name': 'secret-registry' },
            ])('should not filter through %o', async (filter) => {
                const result = await service.getMany({ filter }, denyingRegistryReads());

                expect(result.data.map((n) => n.id).sort()).toEqual(['n-1', 'n-2']);
                expect(repository.findManyCalls.at(-1)?.filters.value).toEqual([]);
            });

            it('should not sort through a registry project', async () => {
                await service.getMany({ sort: '-registryProject.name' }, denyingRegistryReads());

                expect(repository.findManyCalls.at(-1)?.sorts.value).toEqual([]);
            });

            it('should still filter and sort by its own columns', async () => {
                const result = await service.getMany({ filter: { name: 'a' }, sort: '-name' }, denyingRegistryReads());

                expect(result.data.map((n) => n.id)).toEqual(['n-1']);
            });
        });

        // A dotted field is joined and selected without an include.
        it.each([
            ['registry.name', PermissionName.REGISTRY_READ],
            ['registryProject.accountName', PermissionName.REGISTRY_PROJECT_READ],
            ['registryProject.registry.host', PermissionName.REGISTRY_READ],
        ])('should strip fields=%s without the related read permission', async (field, permissionName) => {
            const actor = withUnboundedReach(createAllowAllActor('realm-1'));

            actor.permissionEvaluator.setBehavior(({ method, ctx }) => {
                const names = Array.isArray(ctx.name) ? ctx.name : [ctx.name];

                if (method === 'preEvaluateOneOf' && names.includes(permissionName)) {
                    throw PermissionError.deniedAll(names);
                }
            });

            repository.seed(createTestNode({ id: 'n-1' }));

            await service.getMany({ fields: field }, actor);

            const listCalls = repository.findManyCalls.length;

            await expect(service.getOne('n-1', actor, { fields: field })).resolves.toMatchObject({ id: 'n-1' });
            expect(listCalls).toBeGreaterThan(0);
            expect(repository.findManyCalls.length).toBeGreaterThan(listCalls);

            for (const query of repository.findManyCalls) {
                expect(query.fields.value.map((f) => f.name)).not.toContain(field);
            }

            repository.findManyCalls.length = 0;
            await service.getMany({ fields: field }, withUnboundedReach(createAllowAllActor('realm-1')));
            expect(repository.findManyCalls[0].fields.value.map((f) => f.name)).toContain(field);
        });

        it('should strip include=registryProject.registry without the registry read permission', async () => {
            const actor = withUnboundedReach(createAllowAllActor('realm-1'));

            actor.permissionEvaluator.setBehavior(({ method, ctx }) => {
                const names = Array.isArray(ctx.name) ? ctx.name : [ctx.name];

                if (method === 'preEvaluateOneOf' && names.includes(PermissionName.REGISTRY_READ)) {
                    throw PermissionError.deniedAll(names);
                }
            });

            await service.getMany({ include: 'registryProject.registry' }, actor);

            expect(repository.findManyCalls[0].relations.value.map((r) => r.name)).toEqual(['registryProject']);
        });
    });

    describe('getOne', () => {
        it('should return entity by ID', async () => {
            const node = createTestNode({ id: 'n-1' });

            repository.seed(node);

            const actor = createAllowAllActor();
            const result = await service.getOne('n-1', actor);

            expect(result.id).toBe('n-1');
            expect(actor.permissionEvaluator.preEvaluateOneOfCalls[0]).toEqual({ name: READ_PERMISSIONS });
            expect(actor.permissionEvaluator.compileCalls).toHaveLength(0);
        });

        it('should throw EntityNotFoundError for missing entity', async () => {
            await expect(service.getOne('nonexistent', createAllowAllActor())).rejects.toThrow(EntityNotFoundError);
        });

        it('should reject without a read permission', async () => {
            repository.seed(createTestNode({ id: 'n-1' }));

            await expect(service.getOne('n-1', createDenyAllActor())).rejects.toThrow(PermissionError);
        });
    });

    describe('create', () => {
        it('should create with valid data', async () => {
            const result = await service.create(
                { name: 'new-node' },
                createAllowAllActor('realm-1'),
            );

            expect(result.name).toBe('new-node');
            expect(repository.getAll()).toHaveLength(1);
        });

        it('should deny when actor lacks permission', async () => {
            await expect(
                service.create({ name: 'new-node' }, createDenyAllActor()),
            ).rejects.toThrow(PermissionError);
        });

        it('should set realmId from actor when not provided', async () => {
            const actor = createAllowAllActor('actor-realm-id');

            const result = await service.create(
                { name: 'new-node' },
                actor,
            );

            expect(result.realmId).toBe('actor-realm-id');
        });

        it('should deny creating a node in a realm the grant does not reach', async () => {
            const actor = createScopedActor({ realmId: randomUUID(), realmScope: 'own' });

            await expect(
                service.create(
                    { name: 'new-node', realmId: randomUUID() },
                    actor,
                ),
            ).rejects.toThrow(PermissionError);
            expect(repository.getAll()).toHaveLength(0);
        });

        it('should create a node in another realm with an any-scoped grant', async () => {
            const realmId = randomUUID();

            const result = await service.create(
                { name: 'new-node', realmId },
                createScopedActor({ realmId: randomUUID(), realmScope: 'any' }),
            );

            expect(result.realmId).toBe(realmId);
        });

        it('should evaluate the actor realm as the target when no realm is given', async () => {
            const realmId = randomUUID();

            const result = await service.create(
                { name: 'new-node' },
                createScopedActor({ realmId, realmScope: 'own' }),
            );

            expect(result.realmId).toBe(realmId);

            await expect(
                service.create({ name: 'new-node' }, createScopedActor({ realmScope: 'none' })),
            ).rejects.toThrow(PermissionError);
        });

        it('should link registry project when registryManager is available', async () => {
            registryManager.setDefaultRegistryId('registry-1');

            await service.create(
                { name: 'new-node' },
                createAllowAllActor(),
            );

            expect(registryManager.getLinkCalls()).toHaveLength(1);
            expect(registryManager.getProjects()).toHaveLength(1);
        });

        it('should record the registry assignment when it falls back to the default registry', async () => {
            registryManager.setDefaultRegistryId('registry-1');

            const result = await service.create(
                { name: 'new-node' },
                createAllowAllActor(),
            );

            // A node owning a project but with a null `registryId` reads as
            // "not connected" everywhere the column is the source of truth.
            expect(result.registryId).toBe('registry-1');
            expect(result.registryProjectId).toBe(registryManager.getProjects()[0].id);
        });

        it('should convert non-hex publicKey to hex', async () => {
            const result = await service.create(
                { name: 'new-node', publicKey: 'hello' },
                createAllowAllActor(),
            );

            expect(result.publicKey).toBe('68656c6c6f');
        });
    });

    describe('update', () => {
        it('should convert non-hex publicKey to hex', async () => {
            const node = createTestNode({ realmId: 'realm-1' });

            repository.seed(node);

            const result = await service.update(
                node.id,
                { publicKey: 'hello' },
                createAllowAllActor(),
            );

            expect(result.publicKey).toBe('68656c6c6f');
        });

        it('should update existing entity', async () => {
            const node = createTestNode({ realmId: 'realm-1' });

            repository.seed(node);

            const result = await service.update(
                node.id,
                { name: 'updated-node' },
                createAllowAllActor(),
            );

            expect(result.name).toBe('updated-node');
        });

        // The node's client is server-assigned (NodeClientService): a caller
        // could otherwise bind the node to another client, whose permissions
        // the node-client sync would then rewrite.
        it('should not let a caller bind the node to a client', async () => {
            const node = createTestNode({ realmId: 'realm-1', clientId: null });

            repository.seed(node);

            const result = await service.update(
                node.id,
                { name: 'updated-node', clientId: randomUUID() },
                createAllowAllActor(),
            );

            expect(result.clientId).toBeNull();
        });

        it('should throw EntityNotFoundError for missing entity', async () => {
            await expect(
                service.update('nonexistent', { name: 'updated-node' }, createAllowAllActor()),
            ).rejects.toThrow(EntityNotFoundError);
        });

        it('should deny when actor lacks permission', async () => {
            const node = createTestNode();

            repository.seed(node);

            await expect(
                service.update(node.id, { name: 'updated-node' }, createDenyAllActor()),
            ).rejects.toThrow(PermissionError);
        });

        it('should deny updating a node in a realm the grant does not reach', async () => {
            const node = createTestNode({ realmId: randomUUID() });

            repository.seed(node);

            await expect(
                service.update(node.id, { name: 'updated-node' }, createScopedActor({ realmScope: 'own' })),
            ).rejects.toThrow(PermissionError);
            expect(repository.getAll()[0].name).toBe('test-node');
        });

        it('should evaluate both the stored and the merged node', async () => {
            const realmId = randomUUID();
            const node = createTestNode({ realmId });

            repository.seed(node);

            const actor = createScopedActor({ realmId, realmScope: 'own' });

            await service.update(node.id, { name: 'updated-node' }, actor);

            const names = actor.permissionEvaluator.evaluateCalls
                .map((call) => call.data?.get<Node>(BuiltInPolicyType.ATTRIBUTES)?.name);

            expect(names).toEqual(['test-node', 'updated-node']);
        });

        it('should re-provision the registry project when re-assigned to a different registry', async () => {
            const registryId = randomUUID();
            const nextRegistryId = randomUUID();

            const registryProject = createTestRegistryProject({
                registryId,
                externalName: 'extname',
            });

            registryManager.seedProject(registryProject);

            const node = createTestNode({
                realmId: 'realm-1',
                registryId,
                registryProjectId: registryProject.id,
                externalName: 'extname',
            });

            repository.seed(node);

            const result = await service.update(
                node.id,
                { registryId: nextRegistryId },
                createAllowAllActor(),
            );

            // The stale project (on the old registry) is torn down ...
            expect(registryManager.getUnlinkCalls()).toHaveLength(1);
            expect(registryManager.getUnlinkCalls()[0].id).toBe(registryProject.id);

            // ... and a fresh project is provisioned on the new registry.
            const projects = registryManager.getProjects();

            expect(projects).toHaveLength(1);
            expect(projects[0].id).not.toBe(registryProject.id);
            expect(projects[0].registryId).toBe(nextRegistryId);

            // The node now points at the new project (so credentials resolve the
            // new registry's host, not the old one).
            expect(result.registryProjectId).toBe(projects[0].id);
            expect(registryManager.getLinkCalls()).toContain(projects[0].id);
        });

        it('should retain the active source while dispatching a rename and saving realm changes', async () => {
            const registryId = randomUUID();
            const registryProject = createTestRegistryProject({
                registryId,
                externalName: 'old-name',
                externalId: '42',
                accountId: '7',
                accountSecret: 'source-secret',
            });
            const node = createTestNode({
                registryId,
                registryProjectId: registryProject.id,
                externalName: 'old-name',
                realmId: 'realm-2',
            });

            registryManager.seedProject(registryProject);
            repository.seed(node);

            const result = await service.update(
                node.id,
                { externalName: 'new-name' },
                createAllowAllActor(),
            );

            const saved = registryManager.getProjects()[0];
            const relink = registryManager.getRelinkCalls();

            expect(result.externalName).toBe('new-name');
            expect(saved).toMatchObject({
                id: registryProject.id,
                externalName: 'old-name',
                externalId: '42',
                accountId: '7',
                accountSecret: 'source-secret',
                realmId: 'realm-2',
            });
            expect(relink).toEqual([{ project: saved, targetExternalName: 'new-name' }]);
            expect(registryManager.getUnlinkCalls()).toHaveLength(0);
            expect(registryManager.getLinkCalls()).toHaveLength(0);
        });

        it('should re-read after cutover before saving a project realm and dispatch outside the lock', async () => {
            const registryId = randomUUID();
            const project = createTestRegistryProject({ registryId, externalName: 'source-name' });
            const node = createTestNode({
                registryId,
                registryProjectId: project.id,
                externalName: 'source-name',
                realmId: 'realm-2',
            });

            registryManager.seedProject(project);
            repository.seed(node);

            const loaded = Promise.withResolvers<void>();
            const release = Promise.withResolvers<void>();
            const findProject = registryManager.findProject.bind(registryManager);

            vi.spyOn(registryManager, 'findProject').mockImplementation(async (id) => {
                const result = await findProject(id);

                loaded.resolve();

                return result;
            });

            const relinkProject = registryManager.relinkProject.bind(registryManager);

            vi.spyOn(registryManager, 'relinkProject').mockImplementation(async (...args) => {
                expect(registryManager.isRegistryLocked(registryId)).toBe(false);
                await relinkProject(...args);
            });

            const cutover = registryManager.withRegistryLock(registryId, async () => {
                await release.promise;
                await registryManager.saveProject({
                    ...project,
                    externalName: 'cutover-name',
                    externalId: 'target-id',
                    accountId: 'target-account',
                    accountName: 'target-account-name',
                    accountSecret: 'target-secret',
                });
            });
            const update = service.update(node.id, { externalName: 'next-name' }, createAllowAllActor());

            await loaded.promise;
            expect(registryManager.getRelinkCalls()).toHaveLength(0);
            release.resolve();
            await Promise.all([cutover, update]);

            expect(registryManager.findProject).toHaveBeenCalledTimes(2);

            const saved = registryManager.getProjects()[0];

            expect(saved).toMatchObject({
                externalName: 'cutover-name',
                externalId: 'target-id',
                accountId: 'target-account',
                accountName: 'target-account-name',
                accountSecret: 'target-secret',
                realmId: 'realm-2',
            });
            expect(registryManager.getRelinkCalls()).toEqual([{ project: saved, targetExternalName: 'next-name' }]);
        });

        it('should not resurrect a project removed before acquiring the registry lock', async () => {
            const registryId = randomUUID();
            const project = createTestRegistryProject({ registryId });
            const node = createTestNode({ registryId, registryProjectId: project.id });

            repository.seed(node);
            vi.spyOn(registryManager, 'findProject')
                .mockResolvedValueOnce(project)
                .mockResolvedValueOnce(null);

            const save = vi.spyOn(registryManager, 'saveProject');

            await expect(service.update(node.id, { name: 'updated-node' }, createAllowAllActor()))
                .rejects.toThrow(EntityNotFoundError);
            expect(save).not.toHaveBeenCalled();
            expect(registryManager.getRelinkCalls()).toHaveLength(0);
        });

        it('should save a project realm change without relinking an unchanged name', async () => {
            const registryId = randomUUID();
            const registryProject = createTestRegistryProject({ registryId, externalName: 'same-name' });
            const node = createTestNode({
                registryId,
                registryProjectId: registryProject.id,
                externalName: 'same-name',
                realmId: 'realm-2',
            });

            registryManager.seedProject(registryProject);
            repository.seed(node);

            await service.update(node.id, { name: 'updated-node' }, createAllowAllActor());

            expect(registryManager.getProjects()[0]).toMatchObject({
                externalName: 'same-name',
                realmId: 'realm-2',
            });
            expect(registryManager.getRelinkCalls()).toHaveLength(0);
        });

        it.each([{}, { externalName: 'old-name' }])('should not undo a project rename on an unrelated node update: %j', async (data) => {
            const registryId = randomUUID();
            const registryProject = createTestRegistryProject({ registryId, externalName: 'migrated-name' });
            const node = createTestNode({
                registryId,
                registryProjectId: registryProject.id,
                externalName: 'old-name',
            });

            registryManager.seedProject(registryProject);
            repository.seed(node);

            await service.update(node.id, { ...data, name: 'updated-node' }, createAllowAllActor());

            expect(registryManager.getProjects()[0].externalName).toBe('migrated-name');
            expect(registryManager.getRelinkCalls()).toHaveLength(0);
        });

        it('should keep the existing registry project when the registry is unchanged', async () => {
            const registryId = randomUUID();

            const registryProject = createTestRegistryProject({
                registryId,
                externalName: 'extname',
            });

            registryManager.seedProject(registryProject);

            const node = createTestNode({
                realmId: 'realm-1',
                registryId,
                registryProjectId: registryProject.id,
                externalName: 'extname',
            });

            repository.seed(node);

            const result = await service.update(
                node.id,
                { name: 'renamed-node' },
                createAllowAllActor(),
            );

            expect(registryManager.getUnlinkCalls()).toHaveLength(0);
            expect(registryManager.getProjects()).toHaveLength(1);
            expect(result.registryProjectId).toBe(registryProject.id);
        });

        it('should tear down the registry project when the registry is cleared', async () => {
            const registryId = randomUUID();

            const registryProject = createTestRegistryProject({
                registryId,
                externalName: 'extname',
            });

            registryManager.seedProject(registryProject);

            const node = createTestNode({
                realmId: 'realm-1',
                registryId,
                registryProjectId: registryProject.id,
                externalName: 'extname',
            });

            repository.seed(node);

            const result = await service.update(
                node.id,
                { registryId: null },
                createAllowAllActor(),
            );

            expect(registryManager.getUnlinkCalls()).toHaveLength(1);
            expect(registryManager.getUnlinkCalls()[0].id).toBe(registryProject.id);
            expect(registryManager.getProjects()).toHaveLength(0);

            // No dangling reference: the node must not keep resolving credentials
            // from a registry it is no longer assigned to.
            expect(result.registryId).toBeNull();
            expect(result.registryProjectId).toBeNull();
        });

        it('should keep the registry project when an unrelated field is updated on a node with no registryId', async () => {
            // Nodes provisioned against the *default* registry before that
            // assignment was recorded still carry `registryId = null` while
            // owning a project. A rename must not be read as a disconnect.
            const registryProject = createTestRegistryProject({ externalName: 'extname' });

            registryManager.seedProject(registryProject);

            const node = createTestNode({
                realmId: 'realm-1',
                registryId: null,
                registryProjectId: registryProject.id,
                externalName: 'extname',
            });

            repository.seed(node);

            const result = await service.update(
                node.id,
                { name: 'renamed-node' },
                createAllowAllActor(),
            );

            expect(registryManager.getUnlinkCalls()).toHaveLength(0);
            expect(registryManager.getRemoveCalls()).toHaveLength(0);
            expect(registryManager.getProjects()).toHaveLength(1);
            expect(result.registryProjectId).toBe(registryProject.id);
        });

        it('should detach and persist the node before removing its registry project', async () => {
            const registryId = randomUUID();

            const registryProject = createTestRegistryProject({
                registryId,
                externalName: 'extname',
            });

            registryManager.seedProject(registryProject);

            const node = createTestNode({
                realmId: 'realm-1',
                registryId,
                registryProjectId: registryProject.id,
                externalName: 'extname',
            });

            repository.seed(node);

            // `nodes.registryProjectId` is an `ON DELETE CASCADE` FK, so removing
            // the project while the stored node still points at it would delete the
            // node row. Capture what the repository holds at removal time.
            let persistedAtRemoval: Node | null = null;

            registryManager.observeRemoveProject(() => {
                persistedAtRemoval = repository.getAll()
                    .find((item) => item.id === node.id) ?? null;
            });

            await service.update(node.id, { registryId: null }, createAllowAllActor());

            expect(registryManager.getRemoveCalls()).toHaveLength(1);
            expect(persistedAtRemoval).not.toBeNull();
            expect(persistedAtRemoval!.registryProjectId).toBeNull();
        });

        it('should detach and persist the node before removing the stale project on re-assignment', async () => {
            const registryId = randomUUID();
            const nextRegistryId = randomUUID();

            const registryProject = createTestRegistryProject({
                registryId,
                externalName: 'extname',
            });

            registryManager.seedProject(registryProject);

            const node = createTestNode({
                realmId: 'realm-1',
                registryId,
                registryProjectId: registryProject.id,
                externalName: 'extname',
            });

            repository.seed(node);

            let referencedAtRemoval: string | null | undefined;

            registryManager.observeRemoveProject(() => {
                referencedAtRemoval = repository.getAll()
                    .find((item) => item.id === node.id)?.registryProjectId;
            });

            await service.update(node.id, { registryId: nextRegistryId }, createAllowAllActor());

            // The node already points at the freshly provisioned project — never at
            // the one being removed.
            expect(registryManager.getRemoveCalls()).toHaveLength(1);
            expect(registryManager.getRemoveCalls()[0].id).toBe(registryProject.id);
            expect(referencedAtRemoval).not.toBe(registryProject.id);
        });
    });

    describe('delete', () => {
        it('should delete existing entity', async () => {
            const node = createTestNode();

            repository.seed(node);

            const result = await service.delete(node.id, createAllowAllActor());

            expect(result.id).toBe(node.id);
            expect(repository.getAll()).toHaveLength(0);
        });

        it('should deny when actor lacks permission', async () => {
            const node = createTestNode();

            repository.seed(node);

            await expect(
                service.delete(node.id, createDenyAllActor()),
            ).rejects.toThrow(PermissionError);
        });

        it('should throw EntityNotFoundError for missing entity', async () => {
            await expect(
                service.delete('nonexistent', createAllowAllActor()),
            ).rejects.toThrow(EntityNotFoundError);
        });

        it('should deny deleting a node in a realm the grant does not reach', async () => {
            const node = createTestNode({ realmId: randomUUID() });

            repository.seed(node);

            await expect(
                service.delete(node.id, createScopedActor({ realmScope: 'own' })),
            ).rejects.toThrow(PermissionError);
            expect(repository.getAll()).toHaveLength(1);
        });

        it('should delete a node in another realm with an any-scoped grant', async () => {
            const node = createTestNode({ realmId: randomUUID() });

            repository.seed(node);

            await service.delete(node.id, createScopedActor({ realmScope: 'any' }));
            expect(repository.getAll()).toHaveLength(0);
        });

        it('should unlink registry project on delete', async () => {
            const registryProjectId = randomUUID();

            registryManager.seedProject({
                id: registryProjectId,
                externalName: 'test',
            } as any);

            const node = createTestNode({ registryProjectId });

            repository.seed(node);

            await service.delete(node.id, createAllowAllActor());

            expect(registryManager.getUnlinkCalls()).toHaveLength(1);
            expect(registryManager.getProjects()).toHaveLength(0);
        });
    });
});
