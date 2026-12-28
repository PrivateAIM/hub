/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { randomUUID } from 'node:crypto';
import { BuiltInPolicyType, PermissionError } from '@authup/access';
import type { Node, Registry, RegistryProject } from '@privateaim/core-kit';
import { RegistryProjectType } from '@privateaim/core-kit';
import { BadRequestError, EntityNotFoundError, PermissionDeniedError } from '@privateaim/errors';
import { PermissionName } from '@privateaim/kit';
import { eq } from '@rapiq/core';
import {
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import { RegistryProjectService } from '../../../../../src/core/entities/registry-project/service.ts';
import {
    createAllowAllActor,
    createDenyAllActor,
    createScopedActor,
} from '@privateaim/server-test-kit';
import { FakeRegistryManager } from '../node/fake-registry-manager.ts';
import { createGrantActor } from '../../helpers/index.ts';
import { FakeRegistryProjectRepository } from './fake-repository.ts';
import { FakeNodeRepository } from '../node/fake-repository.ts';

const READ_PERMISSIONS = [
    PermissionName.REGISTRY_PROJECT_READ,
    PermissionName.REGISTRY_PROJECT_MANAGE,
    PermissionName.REGISTRY_MANAGE,
];

function createFakeRegistryProjectRepository() {
    const repo = new FakeRegistryProjectRepository();

    const originalValidateJoinColumns = repo.validateRelations.bind(repo);

    repo.validateRelations = async (data: Partial<RegistryProject>) => {
        await originalValidateJoinColumns(data);

        if (!data.registry) {
            data.registry = {
                id: data.registryId,
                name: 'test-registry',
            } as Registry;
        }
    };

    return repo;
}

function createTestRegistryProject(overrides?: Partial<RegistryProject>): RegistryProject {
    return {
        id: randomUUID(),
        name: 'test-project',
        type: RegistryProjectType.DEFAULT,
        public: false,
        externalName: 'ext-name',
        externalId: null,
        accountId: null,
        accountName: null,
        accountSecret: null,
        webhookName: null,
        webhookExists: null,
        registryId: randomUUID(),
        realmId: 'realm-1',
        createdAt: new Date(),
        updatedAt: new Date(),
        ...overrides,
    } as RegistryProject;
}

const OWN_REALM = randomUUID();

describe('RegistryProjectService', () => {
    let repository: FakeRegistryProjectRepository;
    let registryManager: FakeRegistryManager;
    let nodeRepository: FakeNodeRepository;
    let service: RegistryProjectService;

    beforeEach(() => {
        repository = createFakeRegistryProjectRepository();
        registryManager = new FakeRegistryManager();
        nodeRepository = new FakeNodeRepository();
        service = new RegistryProjectService({
            repository,
            registryManager,
            nodeRepository,
        });
    });

    /** Seeds a node of `realmId` owning the given registry project and returns its client id. */
    function seedNodeClient(registryProjectId: string, realmId = 'realm-1'): string {
        const clientId = randomUUID();

        nodeRepository.seed({
            id: randomUUID(),
            clientId,
            registryProjectId,
            realmId,
        } as Node);

        return clientId;
    }

    describe('getMany', () => {
        it('should return paginated results', async () => {
            repository.seed([
                createTestRegistryProject({ id: 'rp-1' }),
                createTestRegistryProject({ id: 'rp-2' }),
            ]);

            const result = await service.getMany({}, createAllowAllActor('realm-1'));

            expect(result.data).toHaveLength(2);
        });

        it('should check secret field access when entities have accountSecret', async () => {
            repository.seed([
                createTestRegistryProject({ id: 'rp-1', accountSecret: 'secret123' }),
            ]);

            const actor = createAllowAllActor('realm-1');

            await service.getMany({}, actor);

            const manage = actor.permissionEvaluator.evaluateOneOfCalls
                .find((call) => call.name.includes(PermissionName.REGISTRY_PROJECT_SECRET_READ));

            expect(manage?.data?.get(BuiltInPolicyType.REALM_MATCH)).toBe('realm-1');
        });

        it('should reject without a read permission', async () => {
            const actor = createDenyAllActor();

            await expect(service.getMany({}, actor)).rejects.toThrow(PermissionError);
            expect(actor.permissionEvaluator.preEvaluateOneOfCalls[0]).toMatchObject({ name: READ_PERMISSIONS });
        });

        it('should narrow a node-client listing to its own project, secret included', async () => {
            repository.seed([
                createTestRegistryProject({ id: 'rp-1', accountSecret: 'secret' }),
                createTestRegistryProject({ id: 'rp-2', accountSecret: 'other' }),
            ]);

            const actor = createDenyAllActor();

            actor.identity = {
                id: seedNodeClient('rp-1'),
                type: 'client',
                realmId: 'realm-1',
            };

            const result = await service.getMany({}, actor);

            expect(result.data.map((e) => e.id)).toEqual(['rp-1']);
        });

        // `node.clientId` is writable by node managers: a node of another realm
        // pointing at a client must not hand that client its project.
        it('should not bind a client to a node of another realm', async () => {
            repository.seed(createTestRegistryProject({ id: 'rp-1', accountSecret: 'secret' }));

            const actor = createDenyAllActor();

            actor.identity = {
                id: seedNodeClient('rp-1', 'realm-2'),
                type: 'client',
                realmId: 'realm-1',
            };

            await expect(service.getMany({}, actor)).rejects.toThrow(PermissionError);
        });

        it('should apply a read grant a node-client holds instead of narrowing it to its own project', async () => {
            repository.seed([
                createTestRegistryProject({ id: 'rp-1' }),
                createTestRegistryProject({ id: 'rp-2' }),
            ]);

            const actor = createAllowAllActor('realm-1');

            actor.identity = { id: seedNodeClient('rp-1'), type: 'client' };
            actor.permissionEvaluator.setCompileResult({ verdict: 'allow' });

            const result = await service.getMany({}, actor);

            expect(result.data.map((e) => e.id).sort()).toEqual(['rp-1', 'rp-2']);
        });

        it('should strip include=registry without the registry read permission', async () => {
            // Deny only the registry read: the registry-project read itself passes.
            const actor = createAllowAllActor('realm-1');

            actor.permissionEvaluator.setBehavior(({ method, ctx }) => {
                const names = Array.isArray(ctx.name) ? ctx.name : [ctx.name];

                if (method === 'preEvaluateOneOf' && names.includes(PermissionName.REGISTRY_READ)) {
                    throw PermissionError.deniedAll(names);
                }
            });

            await service.getMany({ include: 'registry' }, actor);

            expect(repository.findManyCalls[0].relations.value).toEqual([]);
        });

        it('should not filter or sort through the registry without an include', async () => {
            const actor = createAllowAllActor('realm-1');

            actor.permissionEvaluator.setBehavior(({ method, ctx }) => {
                const names = Array.isArray(ctx.name) ? ctx.name : [ctx.name];

                if (method === 'preEvaluateOneOf' && names.includes(PermissionName.REGISTRY_READ)) {
                    throw PermissionError.deniedAll(names);
                }
            });

            await service.getMany({ filter: { 'registry.name': 'test-registry' }, sort: '-registry.createdAt' }, actor);

            expect(repository.findManyCalls.at(-1)?.filters.value).toEqual([]);
            expect(repository.findManyCalls.at(-1)?.sorts.value).toEqual([]);
        });

        describe('by compile verdict', () => {
            beforeEach(() => {
                repository.seed([
                    createTestRegistryProject({ id: 'rp-1', realmId: 'realm-1' }),
                    createTestRegistryProject({ id: 'rp-2', realmId: 'realm-2' }),
                ]);
            });

            it('should return every row on an allow verdict', async () => {
                const actor = createAllowAllActor('realm-1');

                actor.permissionEvaluator.setCompileResult({ verdict: 'allow' });

                const result = await service.getMany({}, actor);

                expect(result.data.map((e) => e.id).sort()).toEqual(['rp-1', 'rp-2']);
            });

            it('should narrow to the compiled condition', async () => {
                const actor = createAllowAllActor('realm-1');

                actor.permissionEvaluator.setCompileResult({ verdict: 'conditional', condition: eq('realmId', 'realm-2') });

                const result = await service.getMany({}, actor);

                expect(result.data.map((e) => e.id)).toEqual(['rp-2']);
            });

            describe('post', () => {
                // A grant policy no column condition expresses.
                const policy = (row: Record<string, any>) => row.name === 'open';

                beforeEach(() => {
                    repository.clear();
                    repository.seed([
                        createTestRegistryProject({
                            id: 'own-open',
                            realmId: 'realm-1',
                            name: 'open',
                        }),
                        createTestRegistryProject({
                            id: 'own-closed',
                            realmId: 'realm-1',
                            name: 'closed',
                        }),
                        createTestRegistryProject({
                            id: 'foreign-open',
                            realmId: 'realm-2',
                            name: 'open',
                        }),
                        createTestRegistryProject({
                            id: 'global-open',
                            realmId: null,
                            name: 'open',
                        }),
                    ]);
                });

                it('should return exactly the rows the evaluation allows, whatever the actor realm', async () => {
                    const result = await service.getMany({}, createScopedActor({
                        realmId: 'realm-1',
                        realmScope: 'any',
                        policy,
                    }));

                    // Not own-closed, although it is in the actor's realm; the
                    // foreign and the global row the grant reaches are kept.
                    expect(result.data.map((e) => e.id).sort()).toEqual(['foreign-open', 'global-open', 'own-open']);
                    // The candidate count: denied rows stay in the total.
                    expect(result.meta.total).toEqual(4);
                });

                it('should apply the realm scope of the grant per row', async () => {
                    const own = await service.getMany({}, createScopedActor({
                        realmId: 'realm-1',
                        realmScope: 'own',
                        policy,
                    }));

                    expect(own.data.map((e) => e.id)).toEqual(['own-open']);

                    const ownOrNull = await service.getMany({}, createScopedActor({
                        realmId: 'realm-1',
                        realmScope: 'ownOrNull',
                        policy,
                    }));

                    expect(ownOrNull.data.map((e) => e.id).sort()).toEqual(['global-open', 'own-open']);
                });

                it('should decide a record read like the list', async () => {
                    const actor = createScopedActor({
                        realmId: 'realm-1',
                        realmScope: 'any',
                        policy,
                    });

                    await expect(service.getOne('foreign-open', actor)).resolves.toMatchObject({ id: 'foreign-open' });
                    await expect(service.getOne('own-closed', actor)).rejects.toThrow(EntityNotFoundError);
                });
            });

            it('should return nothing on a deny verdict', async () => {
                const actor = createAllowAllActor('realm-1');

                actor.permissionEvaluator.setCompileResult({ verdict: 'deny' });

                const result = await service.getMany({}, actor);

                expect(result.data).toHaveLength(0);
            });
        });
    });

    describe('getOne', () => {
        it('should return entity by ID', async () => {
            const project = createTestRegistryProject({ id: 'rp-1' });

            repository.seed(project);

            const result = await service.getOne('rp-1', createAllowAllActor('realm-1'));

            expect(result.id).toBe('rp-1');
        });

        it('should reject without a read permission', async () => {
            repository.seed(createTestRegistryProject({ id: 'rp-1' }));

            await expect(
                service.getOne('rp-1', createDenyAllActor('realm-1')),
            ).rejects.toThrow(PermissionError);
        });

        it('should answer an out-of-reach row like a missing one', async () => {
            repository.seed(createTestRegistryProject({ id: 'rp-1', realmId: 'other-realm' }));

            await expect(
                service.getOne('rp-1', createScopedActor({ realmId: 'realm-1', realmScope: 'own' })),
            ).rejects.toThrow(EntityNotFoundError);
        });

        it('should throw EntityNotFoundError for missing entity', async () => {
            await expect(
                service.getOne('nonexistent', createAllowAllActor()),
            ).rejects.toThrow(EntityNotFoundError);
        });

        it('should check secret access when entity has accountSecret', async () => {
            const project = createTestRegistryProject({ id: 'rp-1', accountSecret: 'secret' });

            repository.seed(project);

            const actor = createAllowAllActor('realm-1');

            await service.getOne('rp-1', actor);

            const manage = actor.permissionEvaluator.evaluateOneOfCalls
                .find((call) => call.name.includes(PermissionName.REGISTRY_PROJECT_SECRET_READ));

            expect(manage?.data?.get(BuiltInPolicyType.REALM_MATCH)).toBe('realm-1');
        });

        it('should not reveal a secret outside the realm a REGISTRY_MANAGE grant reaches', async () => {
            repository.seed(createTestRegistryProject({
                id: 'rp-1',
                accountSecret: 'secret',
                realmId: 'realm-2',
            }));

            // Reads reach every realm; REGISTRY_MANAGE is evaluated at `own`.
            const actor = createScopedActor({ realmId: 'realm-1', realmScope: 'own' });

            actor.permissionEvaluator.setCompileResult({ verdict: 'allow' });

            await expect(service.getOne('rp-1', actor)).rejects.toThrow(PermissionDeniedError);
        });

        it('should reveal the secret of a realm-less project only to a grant reaching every realm', async () => {
            repository.seed(createTestRegistryProject({
                id: 'rp-1',
                accountSecret: 'secret',
                realmId: null,
            }));

            const denied = createScopedActor({ realmScope: 'ownOrNull' });

            await expect(service.getOne('rp-1', denied)).rejects.toThrow(PermissionDeniedError);
            await expect(service.getMany({}, denied)).rejects.toThrow(PermissionDeniedError);

            await expect(service.getOne('rp-1', createScopedActor({ realmScope: 'any' })))
                .resolves.toMatchObject({ accountSecret: 'secret' });
        });

        it('should reveal a secret inside the realm a REGISTRY_MANAGE grant reaches', async () => {
            repository.seed(createTestRegistryProject({
                id: 'rp-1',
                accountSecret: 'secret',
                realmId: 'realm-1',
            }));

            const actor = createScopedActor({ realmId: 'realm-1', realmScope: 'own' });

            actor.permissionEvaluator.setCompileResult({ verdict: 'allow' });

            const result = await service.getOne('rp-1', actor);

            expect(result.accountSecret).toBe('secret');
        });

        it.each([
            ['any', ['rp-own', 'rp-foreign', 'rp-shared']],
            ['ownOrNull', ['rp-own']],
            ['own', ['rp-own']],
        ] as const)('should reveal the secrets a REGISTRY_PROJECT_SECRET_READ grant of scope %s reaches', async (scope, reached) => {
            const ids = ['rp-own', 'rp-foreign', 'rp-shared'];

            repository.seed([
                createTestRegistryProject({
                    id: 'rp-own', 
                    accountSecret: 'secret', 
                    realmId: OWN_REALM, 
                }),
                createTestRegistryProject({
                    id: 'rp-foreign', 
                    accountSecret: 'secret', 
                    realmId: randomUUID(), 
                }),
                createTestRegistryProject({
                    id: 'rp-shared', 
                    accountSecret: 'secret', 
                    realmId: null, 
                }),
            ]);

            const actor = await createGrantActor({
                realmId: OWN_REALM,
                grants: {
                    [PermissionName.REGISTRY_PROJECT_READ]: 'any',
                    [PermissionName.REGISTRY_PROJECT_SECRET_READ]: scope,
                },
            });

            for (const id of ids) {
                const read = service.getOne(id, actor);

                if ((reached as readonly string[]).includes(id)) {
                    await expect(read).resolves.toMatchObject({ accountSecret: 'secret' });
                } else {
                    await expect(read).rejects.toThrow(PermissionDeniedError);
                }
            }
        });

        it.each([
            PermissionName.REGISTRY_PROJECT_READ,
            PermissionName.REGISTRY_PROJECT_MANAGE,
        ])('should not reveal a secret by %s alone', async (name) => {
            repository.seed(createTestRegistryProject({
                id: 'rp-1', 
                accountSecret: 'secret', 
                realmId: OWN_REALM, 
            }));

            const actor = await createGrantActor({ realmId: OWN_REALM, grants: { [name]: 'any' } });

            await expect(service.getOne('rp-1', actor)).rejects.toThrow(PermissionDeniedError);
            await expect(service.getMany({}, actor)).rejects.toThrow(PermissionDeniedError);
        });

        it('should not read a project by REGISTRY_PROJECT_SECRET_READ alone', async () => {
            repository.seed(createTestRegistryProject({
                id: 'rp-1', 
                accountSecret: 'secret', 
                realmId: OWN_REALM, 
            }));

            const actor = await createGrantActor({ realmId: OWN_REALM, grants: { [PermissionName.REGISTRY_PROJECT_SECRET_READ]: 'any' } });

            await expect(service.getOne('rp-1', actor)).rejects.toThrow(PermissionError);
        });

        it('should allow node-client to access own registry project secret', async () => {
            const registryProjectId = 'rp-1';
            const clientId = randomUUID();

            const project = createTestRegistryProject({
                id: registryProjectId,
                accountSecret: 'secret',
            });

            repository.seed(project);

            nodeRepository.seed({
                id: randomUUID(),
                clientId,
                registryProjectId,
                realmId: 'realm-1',
            } as Node);

            const actor = createDenyAllActor();

            actor.identity = {
                id: clientId,
                type: 'client',
                realmId: 'realm-1',
            };

            const result = await service.getOne(registryProjectId, actor);

            expect(result.id).toBe(registryProjectId);
        });

        it('should answer a node-client reading another registry project like a missing row', async () => {
            repository.seed([
                createTestRegistryProject({ id: 'rp-1' }),
                createTestRegistryProject({ id: 'rp-2' }),
            ]);

            const actor = createDenyAllActor();

            actor.identity = {
                id: seedNodeClient('rp-1'),
                type: 'client',
                realmId: 'realm-1',
            };

            await expect(service.getOne('rp-2', actor)).rejects.toThrow(EntityNotFoundError);
        });

        it('should not mistake a failing permission check for a denial', async () => {
            // Only a denial may fall through to the node-client fallback; an
            // infrastructure failure must surface instead of being read as
            // "not permitted" and answered by the fallback.
            const registryProjectId = 'rp-1';
            const clientId = randomUUID();

            repository.seed(createTestRegistryProject({ id: registryProjectId, accountSecret: 'secret' }));
            nodeRepository.seed({
                id: randomUUID(),
                clientId,
                registryProjectId,
            } as Node);

            const failure = new Error('catalog unreachable');
            const actor = createDenyAllActor();

            actor.identity = { id: clientId, type: 'client' };
            actor.permissionEvaluator.denyAll(failure);

            await expect(service.getOne(registryProjectId, actor)).rejects.toBe(failure);
        });
    });

    describe('create', () => {
        it('should create with valid data', async () => {
            const registryId = randomUUID();

            const result = await service.create(
                {
                    name: 'new-project',
                    type: RegistryProjectType.DEFAULT,
                    externalName: 'ext',
                    registryId,
                },
                createScopedActor({ realmScope: 'any' }),
            );

            expect(result.name).toBe('new-project');
            expect(repository.getAll()).toHaveLength(1);
        });

        it('should reserve the name under the migration lock and link after release', async () => {
            const registryId = randomUUID();
            const save = repository.save.bind(repository);
            const link = registryManager.linkProject.bind(registryManager);

            vi.spyOn(repository, 'save').mockImplementation(async (...args) => {
                expect(registryManager.isRegistryLocked(registryId)).toBe(true);

                return save(...args);
            });
            vi.spyOn(registryManager, 'linkProject').mockImplementation(async (...args) => {
                expect(registryManager.isRegistryLocked(registryId)).toBe(false);

                await link(...args);
            });

            await service.create(
                {
                    name: 'new-project',
                    type: RegistryProjectType.DEFAULT,
                    externalName: 'ext',
                    registryId,
                },
                createScopedActor({ realmScope: 'any' }),
            );

            expect(repository.save).toHaveBeenCalledOnce();
            expect(registryManager.getLinkCalls()).toHaveLength(1);
        });

        it('should retain standalone creates without a registry manager', async () => {
            const standalone = new RegistryProjectService({ repository });
            const result = await standalone.create({
                name: 'new-project',
                type: RegistryProjectType.DEFAULT,
                externalName: 'ext',
                registryId: randomUUID(),
            }, createScopedActor({ realmScope: 'any' }));

            expect(result.name).toBe('new-project');
            expect(repository.getAll()).toHaveLength(1);
        });

        it('should deny when actor lacks permission', async () => {
            await expect(
                service.create(
                    {
                        name: 'new-project',
                        type: RegistryProjectType.DEFAULT,
                        externalName: 'ext',
                        registryId: randomUUID(),
                    },
                    createDenyAllActor(),
                ),
            ).rejects.toThrow(PermissionError);
        });

        // A project created here carries no realm: it is shared by every realm.
        it.each(['own', 'ownOrNull'] as const)('should refuse to create with a grant of realm scope %s', async (realmScope) => {
            const data = {
                name: 'new-project',
                type: RegistryProjectType.DEFAULT,
                externalName: 'ext',
                registryId: randomUUID(),
            };

            await expect(
                service.create(data, createScopedActor({ realmScope })),
            ).rejects.toThrow(PermissionDeniedError);
            expect(repository.getAll()).toHaveLength(0);
            expect(registryManager.getLinkCalls()).toHaveLength(0);
        });
    });

    describe('update', () => {
        it('should update existing entity', async () => {
            const project = createTestRegistryProject();

            repository.seed(project);

            const result = await service.update(
                project.id,
                { name: 'updated-project' },
                createAllowAllActor(),
            );

            expect(result.name).toBe('updated-project');
        });

        it('should throw EntityNotFoundError for missing entity', async () => {
            await expect(
                service.update('nonexistent', { name: 'updated-project' }, createAllowAllActor()),
            ).rejects.toThrow(EntityNotFoundError);
        });

        it('should deny when actor lacks permission', async () => {
            const project = createTestRegistryProject();

            repository.seed(project);

            await expect(
                service.update(project.id, { name: 'updated-project' }, createDenyAllActor()),
            ).rejects.toThrow(PermissionError);
        });

        it('should deny updating a project in a realm the grant does not reach', async () => {
            const project = createTestRegistryProject({ realmId: 'other-realm' });

            repository.seed(project);

            await expect(
                service.update(project.id, { name: 'updated-project' }, createScopedActor({ realmId: 'realm-1', realmScope: 'own' })),
            ).rejects.toThrow(PermissionError);
            expect(registryManager.getLinkCalls()).toHaveLength(0);
        });

        it('should update a realm-less project only with a grant reaching every realm', async () => {
            const project = createTestRegistryProject({ realmId: null });

            repository.seed(project);

            for (const realmScope of ['own', 'ownOrNull'] as const) {
                await expect(
                    service.update(project.id, { name: 'updated-project' }, createScopedActor({ realmScope })),
                ).rejects.toThrow(PermissionDeniedError);
            }

            expect(repository.getAll()[0].name).toBe('test-project');

            const result = await service.update(project.id, { name: 'updated-project' }, createScopedActor({ realmScope: 'any' }));

            expect(result.name).toBe('updated-project');
        });

        it('should evaluate both the stored and the merged project', async () => {
            const project = createTestRegistryProject({ realmId: 'realm-1' });

            repository.seed(project);

            const actor = createScopedActor({ realmId: 'realm-1', realmScope: 'own' });

            await service.update(project.id, { name: 'updated-project' }, actor);

            const names = actor.permissionEvaluator.evaluateCalls
                .map((call) => call.data?.get<RegistryProject>(BuiltInPolicyType.ATTRIBUTES)?.name);

            expect(names).toEqual(['test-project', 'updated-project']);
        });

        it('should authorize the rename target but retain the active source until migration completes', async () => {
            const project = createTestRegistryProject({
                externalName: 'old-name',
                externalId: '42',
                accountId: '7',
                accountSecret: 'source-secret',
            });

            repository.seed(project);

            const actor = createScopedActor({ realmId: 'realm-1', realmScope: 'own' });
            const result = await service.update(
                project.id,
                { name: 'updated-project', externalName: 'new-name' },
                actor,
            );

            const names = actor.permissionEvaluator.evaluateCalls
                .map((call) => call.data?.get<RegistryProject>(BuiltInPolicyType.ATTRIBUTES)?.externalName);

            expect(names).toEqual(['old-name', 'new-name']);
            expect(result).toMatchObject({
                id: project.id,
                name: 'updated-project',
                externalName: 'old-name',
                externalId: '42',
                accountId: '7',
                accountSecret: 'source-secret',
            });
            expect(await repository.findOneById(project.id)).toEqual(result);
            expect(registryManager.getRelinkCalls()).toEqual([{
                project: result,
                targetExternalName: 'new-name',
            }]);
            expect(registryManager.getUnlinkCalls()).toHaveLength(0);
            expect(registryManager.getLinkCalls()).toHaveLength(0);
        });

        it.each([undefined, 'next-name'])('should preserve a concurrent cutover when updating externalName to %s', async (externalName) => {
            const project = createTestRegistryProject({ externalName: 'source-name' });

            repository.seed(project);

            const loaded = Promise.withResolvers<void>();
            const release = Promise.withResolvers<void>();
            const findOneBy = repository.findOneBy.bind(repository);

            vi.spyOn(repository, 'findOneBy').mockImplementation(async (where) => {
                const result = await findOneBy(where);

                loaded.resolve();

                return result;
            });

            const actor = createAllowAllActor();
            const evaluate = actor.permissionEvaluator.evaluate.bind(actor.permissionEvaluator);

            vi.spyOn(actor.permissionEvaluator, 'evaluate').mockImplementation(async (...args) => {
                expect(registryManager.isRegistryLocked(project.registryId)).toBe(true);

                return evaluate(...args);
            });

            const save = repository.save.bind(repository);

            vi.spyOn(repository, 'save').mockImplementation(async (...args) => {
                expect(registryManager.isRegistryLocked(project.registryId)).toBe(true);

                return save(...args);
            });

            const linkProject = registryManager.linkProject.bind(registryManager);
            const relinkProject = registryManager.relinkProject.bind(registryManager);

            vi.spyOn(registryManager, 'linkProject').mockImplementation(async (...args) => {
                expect(registryManager.isRegistryLocked(project.registryId)).toBe(false);
                await linkProject(...args);
            });
            vi.spyOn(registryManager, 'relinkProject').mockImplementation(async (...args) => {
                expect(registryManager.isRegistryLocked(project.registryId)).toBe(false);
                await relinkProject(...args);
            });

            const cutover = registryManager.withRegistryLock(project.registryId, async () => {
                await release.promise;
                await save({
                    ...project,
                    externalName: 'cutover-name',
                    externalId: 'target-id',
                    accountId: 'target-account',
                    accountName: 'target-account-name',
                    accountSecret: 'target-secret',
                });
            });
            const update = service.update(project.id, { name: 'updated-project', externalName }, actor);

            await loaded.promise;
            expect(repository.save).not.toHaveBeenCalled();
            release.resolve();
            await cutover;

            const result = await update;

            expect(repository.findOneBy).toHaveBeenCalledTimes(2);
            expect(result).toMatchObject({
                name: 'updated-project',
                externalName: 'cutover-name',
                externalId: 'target-id',
                accountId: 'target-account',
                accountName: 'target-account-name',
                accountSecret: 'target-secret',
            });
            expect(await repository.findOneById(project.id)).toEqual(result);

            if (externalName) {
                expect(registryManager.getRelinkCalls()).toEqual([{ project: result, targetExternalName: externalName }]);
            } else {
                expect(registryManager.getLinkCalls()).toEqual([project.id]);
            }
        });

        it('should retain standalone updates without a registry manager', async () => {
            const project = createTestRegistryProject();
            const standalone = new RegistryProjectService({ repository });

            repository.seed(project);

            const result = await standalone.update(project.id, { name: 'updated-project' }, createAllowAllActor());

            expect(result.name).toBe('updated-project');
        });

        it('should ignore registry reassignment on update because registryId is create-only', async () => {
            const project = createTestRegistryProject();

            repository.seed(project);

            const result = await service.update(
                project.id,
                { name: 'updated-project', registryId: randomUUID() },
                createAllowAllActor(),
            );

            expect(result.registryId).toBe(project.registryId);
        });

        it('should reject renaming the hardcoded master images project', async () => {
            const project = createTestRegistryProject({ type: RegistryProjectType.MASTER_IMAGES });

            repository.seed(project);

            await expect(service.update(
                project.id,
                { externalName: 'new-name' },
                createAllowAllActor(),
            )).rejects.toThrow(BadRequestError);
            expect(await repository.findOneById(project.id)).toEqual(project);
            expect(registryManager.getRelinkCalls()).toHaveLength(0);
            expect(registryManager.getLinkCalls()).toHaveLength(0);
        });

        it('should only link (not unlink) when externalName does not change', async () => {
            const project = createTestRegistryProject({ externalName: 'same-name' });

            repository.seed(project);

            await service.update(
                project.id,
                { name: 'updated' },
                createAllowAllActor(),
            );

            expect(registryManager.getUnlinkCalls()).toHaveLength(0);
            expect(registryManager.getLinkCalls()).toHaveLength(1);
        });
    });

    describe('delete', () => {
        it('should delete existing entity', async () => {
            const project = createTestRegistryProject();

            repository.seed(project);

            const result = await service.delete(project.id, createAllowAllActor());

            expect(result.id).toBe(project.id);
            expect(repository.getAll()).toHaveLength(0);
        });

        it('should deny when actor lacks permission', async () => {
            const project = createTestRegistryProject();

            repository.seed(project);

            await expect(
                service.delete(project.id, createDenyAllActor()),
            ).rejects.toThrow(PermissionError);
        });

        it('should throw EntityNotFoundError for missing entity', async () => {
            await expect(
                service.delete('nonexistent', createAllowAllActor()),
            ).rejects.toThrow(EntityNotFoundError);
        });

        it('should deny deleting a project in a realm the grant does not reach', async () => {
            const project = createTestRegistryProject({ realmId: 'other-realm' });

            repository.seed(project);

            await expect(
                service.delete(project.id, createScopedActor({ realmId: 'realm-1', realmScope: 'own' })),
            ).rejects.toThrow(PermissionError);
            expect(repository.getAll()).toHaveLength(1);
        });

        it('should delete a realm-less project only with a grant reaching every realm', async () => {
            const project = createTestRegistryProject({ realmId: null });

            repository.seed(project);

            for (const realmScope of ['own', 'ownOrNull'] as const) {
                await expect(
                    service.delete(project.id, createScopedActor({ realmScope })),
                ).rejects.toThrow(PermissionDeniedError);
            }

            expect(registryManager.getUnlinkCalls()).toHaveLength(0);

            await service.delete(project.id, createScopedActor({ realmScope: 'any' }));
            expect(repository.getAll()).toHaveLength(0);
        });

        it('should unlink project via registryManager on delete', async () => {
            const project = createTestRegistryProject();

            repository.seed(project);

            await service.delete(project.id, createAllowAllActor());

            expect(registryManager.getUnlinkCalls()).toHaveLength(1);
        });
    });
});
