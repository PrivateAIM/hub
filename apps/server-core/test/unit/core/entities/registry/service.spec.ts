/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { PermissionError, isPermissionError } from '@authup/access';
import { randomUUID } from 'node:crypto';
import type { Registry, RegistryProject } from '@privateaim/core-kit';
import { RegistryAPICommand } from '@privateaim/core-kit';
import { BadRequestError, EntityNotFoundError, PermissionDeniedError } from '@privateaim/errors';
import { PermissionName } from '@privateaim/kit';
import {
    beforeEach,
    describe,
    expect,
    it,
} from 'vitest';
import { RegistryService } from '../../../../../src/core/entities/registry/service.ts';
import { 
    FakeEntityRepository, 
    createAllowAllActor, 
    createDenyAllActor, 
    createScopedActor, 
} from '@privateaim/server-test-kit';
import { createGrantActor } from '../../helpers/index.ts';
import { FakeRegistryRepository } from './fake-repository.ts';
import { FakeRegistryDispatcher } from './fake-dispatcher.ts';

const READ_PERMISSIONS = [
    PermissionName.REGISTRY_READ,
    PermissionName.REGISTRY_MANAGE,
    PermissionName.REGISTRY_PROJECT_MANAGE,
];

function createTestRegistry(overrides?: Partial<Registry>): Registry {
    return {
        id: randomUUID(),
        name: 'test-registry',
        host: 'registry.example.com',
        accountName: 'admin',
        accountSecret: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        ...overrides,
    } as Registry;
}

describe('RegistryService', () => {
    let repository: FakeRegistryRepository;
    let registryProjectRepository: FakeEntityRepository<RegistryProject>;
    let registryDispatcher: FakeRegistryDispatcher;
    let service: RegistryService;

    beforeEach(() => {
        repository = new FakeRegistryRepository();
        registryProjectRepository = new FakeEntityRepository<RegistryProject>();
        registryDispatcher = new FakeRegistryDispatcher();
        service = new RegistryService({
            repository,
            registryProjectRepository,
            registryDispatcher,
        });
    });

    describe('getMany', () => {
        it('should return paginated results', async () => {
            repository.seed([
                createTestRegistry({ id: 'r-1' }),
                createTestRegistry({ id: 'r-2' }),
            ]);

            const result = await service.getMany({}, createAllowAllActor());

            expect(result.data).toHaveLength(2);
        });

        it('should check permission when secret field is requested', async () => {
            repository.seed(createTestRegistry());

            const actor = createScopedActor({ realmScope: 'any' });

            await service.getMany(
                { fields: '+accountSecret' },
                actor,
            );

            expect(actor.permissionEvaluator.preEvaluateCalls.length).toBeGreaterThan(0);
        });

        it('should deny when requesting secret without permission', async () => {
            repository.seed(createTestRegistry());

            // The read gate (preEvaluateOneOf) passes; only the REGISTRY_MANAGE
            // check guarding the secret (preEvaluate) is denied.
            const actor = createAllowAllActor();

            actor.permissionEvaluator.deny('preEvaluate');

            await expect(
                service.getMany({ fields: '+accountSecret' }, actor),
            ).rejects.toThrow(PermissionError);
        });

        it('should only run the read gate when the secret field is not requested', async () => {
            repository.seed(createTestRegistry());

            const actor = createAllowAllActor();

            await service.getMany({}, actor);

            expect(actor.permissionEvaluator.preEvaluateOneOfCalls).toEqual([{ name: READ_PERMISSIONS }]);
            expect(actor.permissionEvaluator.preEvaluateCalls).toHaveLength(0);
            expect(actor.permissionEvaluator.compileCalls).toHaveLength(0);
        });

        it('should reject without a read permission', async () => {
            await expect(service.getMany({}, createDenyAllActor())).rejects.toThrow(PermissionError);
            expect(repository.findManyCalls).toHaveLength(0);
        });
    });

    describe('getOne', () => {
        it('should return entity by ID', async () => {
            const registry = createTestRegistry({ id: 'r-1' });

            repository.seed(registry);

            const actor = createAllowAllActor();
            const result = await service.getOne('r-1', actor);

            expect(result.id).toBe('r-1');
            expect(actor.permissionEvaluator.preEvaluateOneOfCalls).toEqual([{ name: READ_PERMISSIONS }]);
            expect(actor.permissionEvaluator.compileCalls).toHaveLength(0);
        });

        it('should reject without a read permission', async () => {
            repository.seed(createTestRegistry({ id: 'r-1' }));

            await expect(service.getOne('r-1', createDenyAllActor())).rejects.toThrow(PermissionError);
        });

        it('should throw EntityNotFoundError for missing entity', async () => {
            await expect(
                service.getOne('nonexistent', createAllowAllActor()),
            ).rejects.toThrow(EntityNotFoundError);
        });

        it('should check permission when query requests secret field', async () => {
            const registry = createTestRegistry({ id: 'r-1' });

            repository.seed(registry);

            const actor = createScopedActor({ realmScope: 'any' });

            await service.getOne('r-1', actor, { fields: '+accountSecret' });

            expect(actor.permissionEvaluator.preEvaluateCalls.length).toBeGreaterThan(0);
        });
    });

    describe('create', () => {
        it('should create with valid data', async () => {
            const result = await service.create(
                { name: 'new-registry', host: 'https://registry.io:5000/v2' },
                createScopedActor({ realmScope: 'any' }),
            );

            expect(result.name).toBe('new-registry');
            expect(repository.getAll()).toHaveLength(1);
        });

        it('should extract hostname from host string', async () => {
            const result = await service.create(
                { name: 'new-registry', host: 'https://registry.io:5000/v2' },
                createScopedActor({ realmScope: 'any' }),
            );

            expect(result.host).toBe('registry.io');
        });

        it('should deny when actor lacks permission', async () => {
            await expect(
                service.create(
                    { name: 'new-registry', host: 'registry.io' },
                    createDenyAllActor(),
                ),
            ).rejects.toThrow(PermissionError);
        });
    });

    describe('update', () => {
        it('should update existing entity', async () => {
            const registry = createTestRegistry();

            repository.seed(registry);

            const result = await service.update(
                registry.id,
                { name: 'updated-registry' },
                createScopedActor({ realmScope: 'any' }),
            );

            expect(result.name).toBe('updated-registry');
        });

        it('should throw EntityNotFoundError for missing entity', async () => {
            await expect(
                service.update('nonexistent', { name: 'updated-registry' }, createScopedActor({ realmScope: 'any' })),
            ).rejects.toThrow(EntityNotFoundError);
        });

        it('should deny when actor lacks permission', async () => {
            const registry = createTestRegistry();

            repository.seed(registry);

            await expect(
                service.update(registry.id, { name: 'updated-registry' }, createDenyAllActor()),
            ).rejects.toThrow(PermissionError);
        });

        it('should extract hostname on update', async () => {
            const registry = createTestRegistry();

            repository.seed(registry);

            const result = await service.update(
                registry.id,
                { host: 'https://new-host.io/v2' },
                createScopedActor({ realmScope: 'any' }),
            );

            expect(result.host).toBe('new-host.io');
        });
    });

    describe('delete', () => {
        it('should delete existing entity', async () => {
            const registry = createTestRegistry();

            repository.seed(registry);

            const result = await service.delete(registry.id, createScopedActor({ realmScope: 'any' }));

            expect(result.id).toBe(registry.id);
            expect(repository.getAll()).toHaveLength(0);
        });

        it('should deny when actor lacks permission', async () => {
            const registry = createTestRegistry();

            repository.seed(registry);

            await expect(
                service.delete(registry.id, createDenyAllActor()),
            ).rejects.toThrow(PermissionError);
        });

        it('should throw EntityNotFoundError for missing entity', async () => {
            await expect(
                service.delete('nonexistent', createScopedActor({ realmScope: 'any' })),
            ).rejects.toThrow(EntityNotFoundError);
        });
    });

    describe('executeCommand', () => {
        describe('SETUP/CLEANUP/DELETE', () => {
            it('should call registryDispatcher for SETUP command', async () => {
                const registry = createTestRegistry({ id: 'r-1' });

                repository.seed(registry);

                await service.executeCommand(
                    RegistryAPICommand.SETUP,
                    { id: 'r-1' },
                    createScopedActor({ realmScope: 'any' }),
                );

                expect(registryDispatcher.getCallCount()).toBe(1);
                expect(registryDispatcher.getCalls()[0].command).toBe('SETUP');
            });

            it('should call registryDispatcher for CLEANUP command', async () => {
                const registry = createTestRegistry({ id: 'r-1' });

                repository.seed(registry);

                await service.executeCommand(
                    RegistryAPICommand.CLEANUP,
                    { id: 'r-1' },
                    createScopedActor({ realmScope: 'any' }),
                );

                expect(registryDispatcher.getCalls()[0].command).toBe('CLEANUP');
            });

            it('should throw EntityNotFoundError when registry does not exist', async () => {
                await expect(
                    service.executeCommand(
                        RegistryAPICommand.SETUP,
                        { id: 'nonexistent' },
                        createScopedActor({ realmScope: 'any' }),
                    ),
                ).rejects.toThrow(EntityNotFoundError);
            });
        });

        describe('PROJECT_LINK/PROJECT_UNLINK', () => {
            it('should call registryDispatcher for PROJECT_LINK', async () => {
                const project = {
                    id: 'rp-1',
                    registryId: 'r-1',
                    externalName: 'ext',
                    accountId: 'acc-1',
                    realmId: null,
                } as RegistryProject;

                registryProjectRepository.seed(project);

                await service.executeCommand(
                    RegistryAPICommand.PROJECT_LINK,
                    { id: 'rp-1', secret: 'secret123' },
                    createScopedActor({ realmScope: 'any' }),
                );

                expect(registryDispatcher.getCallCount()).toBe(1);
                expect(registryDispatcher.getCalls()[0].command).toBe('PROJECT_LINK');
            });

            it('should call registryDispatcher for PROJECT_UNLINK', async () => {
                const project = {
                    id: 'rp-1',
                    registryId: 'r-1',
                    externalName: 'ext',
                    accountId: 'acc-1',
                } as RegistryProject;

                registryProjectRepository.seed(project);

                await service.executeCommand(
                    RegistryAPICommand.PROJECT_UNLINK,
                    { id: 'rp-1' },
                    createScopedActor({ realmScope: 'any' }),
                );

                expect(registryDispatcher.getCalls()[0].command).toBe('PROJECT_UNLINK');
            });

            it('should throw EntityNotFoundError when registry project does not exist', async () => {
                await expect(
                    service.executeCommand(
                        RegistryAPICommand.PROJECT_LINK,
                        { id: 'nonexistent' },
                        createScopedActor({ realmScope: 'any' }),
                    ),
                ).rejects.toThrow(EntityNotFoundError);
            });
        });

        it('should deny when actor lacks permission', async () => {
            await expect(
                service.executeCommand(
                    RegistryAPICommand.SETUP,
                    { id: 'r-1' },
                    createDenyAllActor(),
                ),
            ).rejects.toThrow(PermissionError);
        });

        it('should throw BadRequestError when registryDispatcher is not available', async () => {
            const serviceWithoutDispatcher = new RegistryService({ repository });

            await expect(
                serviceWithoutDispatcher.executeCommand(
                    RegistryAPICommand.SETUP,
                    { id: 'r-1' },
                    createScopedActor({ realmScope: 'any' }),
                ),
            ).rejects.toThrow(BadRequestError);
        });

        it('should throw BadRequestError for unknown command', async () => {
            await expect(
                service.executeCommand(
                    'unknown' as `${RegistryAPICommand}`,
                    { id: 'r-1' },
                    createScopedActor({ realmScope: 'any' }),
                ),
            ).rejects.toThrow(BadRequestError);
        });
    });

    // e.g. authup's realm_admin, which holds every global permission at `ownOrNull`
    describe.each(['own', 'ownOrNull'] as const)('REGISTRY_MANAGE of realm scope %s', (realmScope) => {
        beforeEach(() => {
            repository.seed(createTestRegistry({ id: 'r-1' }));
        });

        it('should read registries without the secret', async () => {
            const actor = createScopedActor({ realmScope });

            await expect(service.getMany({}, actor)).resolves.toMatchObject({ data: [{ id: 'r-1' }] });
            await expect(service.getOne('r-1', actor)).resolves.toMatchObject({ id: 'r-1' });
        });

        it.each(['+accountSecret', 'id,accountSecret'])('should refuse the secret (%s)', async (fields) => {
            const actor = createScopedActor({ realmScope });

            await expect(service.getMany({ fields }, actor)).rejects.toThrow(PermissionDeniedError);
            await expect(service.getOne('r-1', actor, { fields })).rejects.toThrow(PermissionDeniedError);
        });

        it('should refuse every write and command', async () => {
            const actor = createScopedActor({ realmScope });

            registryProjectRepository.seed({ id: 'r-1', realmId: null } as RegistryProject);

            await expect(service.create({ name: 'new-registry', host: 'registry.io' }, actor)).rejects.toThrow(PermissionDeniedError);
            await expect(service.update('r-1', { name: 'updated-registry' }, actor)).rejects.toThrow(PermissionDeniedError);
            await expect(service.delete('r-1', actor)).rejects.toThrow(PermissionDeniedError);

            for (const command of Object.values(RegistryAPICommand)) {
                await expect(service.executeCommand(command, { id: 'r-1' }, actor)).rejects.toThrow(PermissionDeniedError);
            }

            expect(repository.getAll()).toMatchObject([{ id: 'r-1', name: 'test-registry' }]);
            expect(registryDispatcher.getCallCount()).toBe(0);
        });
    });

    describe('by registry project permissions', () => {
        const OWN_REALM = randomUUID();

        beforeEach(() => {
            repository.seed(createTestRegistry({ id: 'r-1' }));
            registryProjectRepository.seed([
                {
                    id: 'rp-own', 
                    registryId: 'r-1', 
                    realmId: OWN_REALM, 
                } as RegistryProject,
                {
                    id: 'rp-foreign', 
                    registryId: 'r-1', 
                    realmId: randomUUID(), 
                } as RegistryProject,
                {
                    id: 'rp-shared', 
                    registryId: 'r-1', 
                    realmId: null, 
                } as RegistryProject,
            ]);
        });

        it('should let a project manager read registries, but not the secret', async () => {
            const actor = await createGrantActor({ realmId: OWN_REALM, grants: { [PermissionName.REGISTRY_PROJECT_MANAGE]: 'any' } });

            await expect(service.getMany({}, actor)).resolves.toMatchObject({ data: [{ id: 'r-1' }] });
            await expect(service.getOne('r-1', actor)).resolves.toMatchObject({ id: 'r-1' });
            await expect(service.getOne('r-1', actor, { fields: '+accountSecret' })).rejects.toThrow(PermissionError);
        });

        it.each([
            ['any', ['rp-own', 'rp-foreign', 'rp-shared']],
            ['ownOrNull', ['rp-own']],
            ['own', ['rp-own']],
        ] as const)('should connect and disconnect the projects a manage grant of scope %s reaches', async (scope, reached) => {
            const actor = await createGrantActor({ realmId: OWN_REALM, grants: { [PermissionName.REGISTRY_PROJECT_MANAGE]: scope } });

            for (const command of [RegistryAPICommand.PROJECT_LINK, RegistryAPICommand.PROJECT_UNLINK]) {
                const executed: string[] = [];

                for (const id of ['rp-own', 'rp-foreign', 'rp-shared']) {
                    try {
                        await service.executeCommand(command, { id }, actor);
                        executed.push(id);
                    } catch (e) {
                        expect(isPermissionError(e) || e instanceof PermissionDeniedError).toBe(true);
                    }
                }

                expect(executed).toEqual(reached);
            }

            expect(registryDispatcher.getCallCount()).toBe(reached.length * 2);
        });

        it('should refuse a project manager the registry commands', async () => {
            const actor = await createGrantActor({ realmId: OWN_REALM, grants: { [PermissionName.REGISTRY_PROJECT_MANAGE]: 'any' } });

            for (const command of [RegistryAPICommand.SETUP, RegistryAPICommand.CLEANUP, RegistryAPICommand.DELETE]) {
                await expect(service.executeCommand(command, { id: 'r-1' }, actor)).rejects.toThrow(PermissionError);
            }

            expect(registryDispatcher.getCallCount()).toBe(0);
        });

        // choosing the secret is knowing it
        it('should refuse a custom secret without the right to read the secret', async () => {
            const actor = await createGrantActor({
                realmId: OWN_REALM,
                grants: {
                    [PermissionName.REGISTRY_PROJECT_MANAGE]: 'any',
                    [PermissionName.REGISTRY_PROJECT_SECRET_READ]: 'own',
                },
            });
            const link = (id: string) => service.executeCommand(RegistryAPICommand.PROJECT_LINK, { id, secret: 'custom' }, actor);

            await expect(link('rp-foreign')).rejects.toThrow(PermissionDeniedError);
            await expect(link('rp-shared')).rejects.toThrow(PermissionDeniedError);
            expect(registryDispatcher.getCallCount()).toBe(0);

            await link('rp-own');
            expect(registryDispatcher.getCalls()).toMatchObject([{ data: { id: 'rp-own', secret: 'custom' } }]);
        });

        it('should not connect a project by the right to read its secret', async () => {
            const actor = await createGrantActor({
                realmId: OWN_REALM,
                grants: {
                    [PermissionName.REGISTRY_PROJECT_READ]: 'any',
                    [PermissionName.REGISTRY_PROJECT_SECRET_READ]: 'any',
                },
            });

            await expect(service.executeCommand(RegistryAPICommand.PROJECT_LINK, { id: 'rp-own' }, actor)).rejects.toThrow(PermissionError);
            expect(registryDispatcher.getCallCount()).toBe(0);
        });

        it('should still connect any project, with a custom secret, by a registry grant reaching every realm', async () => {
            const actor = await createGrantActor({ realmId: OWN_REALM, grants: { [PermissionName.REGISTRY_MANAGE]: 'any' } });

            for (const id of ['rp-own', 'rp-foreign', 'rp-shared']) {
                await service.executeCommand(RegistryAPICommand.PROJECT_LINK, { id, secret: 'custom' }, actor);
            }

            expect(registryDispatcher.getCallCount()).toBe(3);
        });

        it('should not reveal to an unauthorized caller whether a project exists', async () => {
            const actor = await createGrantActor({ realmId: OWN_REALM, grants: { [PermissionName.REGISTRY_READ]: 'any' } });

            await expect(service.executeCommand(RegistryAPICommand.PROJECT_LINK, { id: 'nonexistent' }, actor)).rejects.toThrow(PermissionError);
        });
    });

    // the schema resolves a key qualified by its own name to the root field
    it.each([
        ['+accountSecret'],
        ['accountSecret'],
        ['registry.accountSecret'],
        ['registry.+accountSecret'],
        ['id,registry.accountSecret'],
        [['id', 'registry.accountSecret']],
        [{ registry: '+accountSecret' }],
        [{ registry: ['id', 'accountSecret'] }],
    ])('should refuse the secret to a reader, however it is named (%j)', async (fields) => {
        repository.seed(createTestRegistry({ id: 'r-1', accountSecret: 'secret' }));

        const actor = await createGrantActor({ realmId: randomUUID(), grants: { [PermissionName.REGISTRY_READ]: 'any' } });

        await expect(service.getMany({ fields }, actor)).rejects.toThrow(PermissionError);
        await expect(service.getOne('r-1', actor, { fields })).rejects.toThrow(PermissionError);
    });
});
