/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { PermissionError } from '@authup/access';
import { randomUUID } from 'node:crypto';
import type { MasterImage } from '@privateaim/core-kit';
import { MasterImageCommand } from '@privateaim/core-kit';
import { PermissionName, ProcessStatus } from '@privateaim/kit';
import { BadRequestError, EntityNotFoundError, PermissionDeniedError } from '@privateaim/errors';
import { MasterImageBuilderEvent } from '@privateaim/server-core-worker-kit';
import {
    beforeEach,
    describe,
    expect,
    it,
} from 'vitest';
import { MasterImageService } from '../../../../../src/core/entities/master-image/service.ts';
import { MasterImageBuilderService } from '../../../../../src/core/services/master-image/index.ts';
import { createAllowAllActor, createDenyAllActor, createScopedActor } from '@privateaim/server-test-kit';
import { FakeMasterImageRepository } from './fake-repository.ts';
import { FakeMasterImageBuilderDispatcher } from './fake-builder-dispatcher.ts';
import { FakeMasterImageSynchronizerDispatcher } from './fake-synchronizer-dispatcher.ts';

const READ_PERMISSIONS = [PermissionName.MASTER_IMAGE_READ, PermissionName.MASTER_IMAGE_MANAGE];

function createTestMasterImage(overrides?: Partial<MasterImage>): MasterImage {
    return {
        id: randomUUID(),
        name: 'test-image',
        path: '/path/to/image',
        virtualPath: 'image/path',
        groupVirtualPath: 'group/path',
        command: null,
        commandArguments: null,
        buildStatus: null,
        buildProgress: null,
        buildHash: null,
        buildSize: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        ...overrides,
    } as MasterImage;
}

const masterImagesConfig = {
    owner: 'privateaim',
    repository: 'master-images',
    branch: 'main',
};

describe('MasterImageService', () => {
    let repository: FakeMasterImageRepository;
    let synchronizerDispatcher: FakeMasterImageSynchronizerDispatcher;
    let builderDispatcher: FakeMasterImageBuilderDispatcher;
    let service: MasterImageService;

    beforeEach(() => {
        repository = new FakeMasterImageRepository();
        synchronizerDispatcher = new FakeMasterImageSynchronizerDispatcher();
        builderDispatcher = new FakeMasterImageBuilderDispatcher();
        service = new MasterImageService({
            repository,
            synchronizerDispatcher,
            builderDispatcher,
            masterImagesConfig,
        });
    });

    describe('getMany', () => {
        it('should return paginated results', async () => {
            repository.seed([
                createTestMasterImage({ id: 'mi-1' }),
                createTestMasterImage({ id: 'mi-2' }),
            ]);

            const actor = createAllowAllActor();
            const result = await service.getMany({}, actor);

            expect(result.data).toHaveLength(2);
            expect(result.meta.total).toBe(2);
            expect(actor.permissionEvaluator.preEvaluateOneOfCalls[0]).toEqual({ name: READ_PERMISSIONS });
            expect(actor.permissionEvaluator.compileCalls[0]).toMatchObject({ name: READ_PERMISSIONS, realm: false });
        });

        it('should reject without a read permission', async () => {
            await expect(service.getMany({}, createDenyAllActor())).rejects.toThrow(PermissionError);
            expect(repository.findManyCalls).toHaveLength(0);
        });
    });

    describe('getOne', () => {
        it('should return entity by ID', async () => {
            const image = createTestMasterImage({ id: 'mi-1' });

            repository.seed(image);

            const actor = createAllowAllActor();
            const result = await service.getOne('mi-1', actor);

            expect(result.id).toBe('mi-1');
            expect(actor.permissionEvaluator.preEvaluateOneOfCalls[0]).toEqual({ name: READ_PERMISSIONS });
            expect(actor.permissionEvaluator.compileCalls[0]).toMatchObject({ name: READ_PERMISSIONS, realm: false });
        });

        it('should throw EntityNotFoundError for missing entity', async () => {
            await expect(service.getOne('nonexistent', createAllowAllActor())).rejects.toThrow(EntityNotFoundError);
        });

        it('should reject without a read permission', async () => {
            repository.seed(createTestMasterImage({ id: 'mi-1' }));

            await expect(service.getOne('mi-1', createDenyAllActor())).rejects.toThrow(PermissionError);
        });
    });

    describe('executeCommand', () => {
        describe('SYNC', () => {
            it('should call synchronizerDispatcher with config', async () => {
                await service.executeCommand(
                    MasterImageCommand.SYNC,
                    {},
                    createScopedActor({ realmScope: 'any' }),
                );

                expect(synchronizerDispatcher.getCallCount()).toBe(1);
                expect(synchronizerDispatcher.getCalls()[0]).toEqual(masterImagesConfig);
            });

            it('should return undefined for sync command', async () => {
                const result = await service.executeCommand(
                    MasterImageCommand.SYNC,
                    {},
                    createScopedActor({ realmScope: 'any' }),
                );

                expect(result).toBeUndefined();
            });

            it('should deny when actor lacks permission', async () => {
                await expect(
                    service.executeCommand(
                        MasterImageCommand.SYNC,
                        {},
                        createDenyAllActor(),
                    ),
                ).rejects.toThrow(PermissionError);
            });
        });

        describe('BUILD', () => {
            it('should call builderDispatcher and set buildStatus to STARTING', async () => {
                const image = createTestMasterImage({ id: 'mi-1' });

                repository.seed(image);

                const result = await service.executeCommand(
                    MasterImageCommand.BUILD,
                    { id: 'mi-1' },
                    createScopedActor({ realmScope: 'any' }),
                );

                expect(result).toBeDefined();
                expect(result!.buildStatus).toBe(ProcessStatus.STARTING);
                expect(builderDispatcher.getCallCount()).toBe(1);
                expect(builderDispatcher.getCalls()[0]).toEqual({ id: 'mi-1' });
            });

            it('should reject a second build while the first is starting', async () => {
                repository.seed(createTestMasterImage({ id: 'mi-1', buildStatus: ProcessStatus.EXECUTED }));
                await service.executeCommand(MasterImageCommand.BUILD, { id: 'mi-1' }, createScopedActor({ realmScope: 'any' }));
                await expect(
                    service.executeCommand(MasterImageCommand.BUILD, { id: 'mi-1' }, createScopedActor({ realmScope: 'any' })),
                ).rejects.toThrow(BadRequestError);

                expect(builderDispatcher.getCallCount()).toBe(1);
                expect(repository.getAll()[0].buildStatus).toBe(ProcessStatus.STARTING);
            });

            it('should take over a starting claim older than the stale threshold', async () => {
                repository.seed(createTestMasterImage({
                    id: 'mi-1',
                    buildStatus: ProcessStatus.STARTING,
                    updatedAt: new Date(Date.now() - 16 * 60 * 1000).toISOString(),
                }));

                await service.executeCommand(MasterImageCommand.BUILD, { id: 'mi-1' }, createScopedActor({ realmScope: 'any' }));
                await expect(
                    service.executeCommand(MasterImageCommand.BUILD, { id: 'mi-1' }, createScopedActor({ realmScope: 'any' })),
                ).rejects.toThrow(BadRequestError);

                expect(builderDispatcher.getCallCount()).toBe(1);
            });

            it('should reject another build while the first is started', async () => {
                repository.seed(createTestMasterImage({ id: 'mi-1', buildStatus: ProcessStatus.STARTED }));

                await expect(
                    service.executeCommand(MasterImageCommand.BUILD, { id: 'mi-1' }, createScopedActor({ realmScope: 'any' })),
                ).rejects.toThrow(BadRequestError);

                expect(repository.getAll()[0].buildStatus).toBe(ProcessStatus.STARTED);
                expect(builderDispatcher.getCallCount()).toBe(0);
            });

            it('should allow takeover of a stale started build', async () => {
                repository.seed(createTestMasterImage({
                    id: 'mi-1',
                    buildStatus: ProcessStatus.STARTED,
                    updatedAt: new Date(Date.now() - 16 * 60 * 1000).toISOString(),
                }));

                const result = await service.executeCommand(
                    MasterImageCommand.BUILD,
                    { id: 'mi-1' },
                    createScopedActor({ realmScope: 'any' }),
                );

                expect(result?.buildStatus).toBe(ProcessStatus.STARTING);
                expect(builderDispatcher.getCallCount()).toBe(1);
            });

            it.each([
                [null, MasterImageBuilderEvent.EXECUTION_FINISHED, ProcessStatus.EXECUTED],
                [null, MasterImageBuilderEvent.EXECUTION_FAILED, ProcessStatus.FAILED],
                [ProcessStatus.EXECUTED, MasterImageBuilderEvent.EXECUTION_FINISHED, ProcessStatus.EXECUTED],
                [ProcessStatus.EXECUTED, MasterImageBuilderEvent.EXECUTION_FAILED, ProcessStatus.FAILED],
            ] as const)('should retain the claim from %s and accept %s after the dispatch rejects', async (buildStatus, event, expectedStatus) => {
                repository.seed(createTestMasterImage({ id: 'mi-1', buildStatus }));

                const failure = new Error('confirmation lost');
                const builderService = new MasterImageBuilderService({ imageRepository: repository });

                builderDispatcher.failWith = failure;

                await expect(service.executeCommand(
                    MasterImageCommand.BUILD,
                    { id: 'mi-1' },
                    createScopedActor({ realmScope: 'any' }),
                )).rejects.toBe(failure);

                expect(builderDispatcher.getCalls()).toEqual([{ id: 'mi-1' }]);
                expect(repository.getAll()[0].buildStatus).toBe(ProcessStatus.STARTING);
                await expect(service.executeCommand(
                    MasterImageCommand.BUILD,
                    { id: 'mi-1' },
                    createScopedActor({ realmScope: 'any' }),
                )).rejects.toThrow(BadRequestError);
                expect(builderDispatcher.getCallCount()).toBe(1);

                await builderService.applyEvent(MasterImageBuilderEvent.EXECUTION_STARTED, { id: 'mi-1' });
                expect(repository.getAll()[0].buildStatus).toBe(ProcessStatus.STARTED);

                const progressPayload = {
                    id: 'mi-1',
                    progress: {
                        current: 1,
                        total: 2,
                        percent: 50,
                    },
                };

                await builderService.applyEvent(MasterImageBuilderEvent.EXECUTION_PROGRESS, progressPayload);
                expect(repository.getAll()[0].buildProgress).toBe(50);
                await builderService.applyEvent(event, { id: 'mi-1' });
                expect(repository.getAll()[0].buildStatus).toBe(expectedStatus);
            });

            it.each([ProcessStatus.STARTING, ProcessStatus.STARTED])(
                'should keep a renewed stale %s claim after failed dispatch and block an immediate retry',
                async (buildStatus) => {
                    const updatedAt = new Date(Date.now() - 16 * 60 * 1000).toISOString();

                    repository.seed(createTestMasterImage({
                        id: 'mi-1',
                        buildStatus,
                        updatedAt,
                    }));

                    const failure = new Error('broker unavailable');
                    const claimedAfter = Date.now();

                    builderDispatcher.failWith = failure;

                    await expect(service.executeCommand(
                        MasterImageCommand.BUILD,
                        { id: 'mi-1' },
                        createScopedActor({ realmScope: 'any' }),
                    )).rejects.toBe(failure);

                    const stored = await repository.findOneById('mi-1');

                    expect(stored.buildStatus).toBe(ProcessStatus.STARTING);
                    expect(new Date(stored.updatedAt).getTime()).toBeGreaterThanOrEqual(claimedAfter);

                    builderDispatcher.failWith = undefined;

                    await expect(service.executeCommand(
                        MasterImageCommand.BUILD,
                        { id: 'mi-1' },
                        createScopedActor({ realmScope: 'any' }),
                    )).rejects.toThrow(BadRequestError);
                    expect(builderDispatcher.getCallCount()).toBe(1);
                },
            );

            it('should not revert a status a worker event already advanced', async () => {
                repository.seed(createTestMasterImage({ id: 'mi-1', buildStatus: ProcessStatus.EXECUTED }));
                builderDispatcher.failWith = new Error('publish confirm timed out');

                const builderService = new MasterImageBuilderService({ imageRepository: repository });

                // The broker took the message and the worker reported before dispatch rejected.
                builderDispatcher.onExecute = async () => {
                    await builderService.applyEvent(MasterImageBuilderEvent.EXECUTION_STARTED, { id: 'mi-1' });
                };

                await expect(
                    service.executeCommand(
                        MasterImageCommand.BUILD,
                        { id: 'mi-1' },
                        createScopedActor({ realmScope: 'any' }),
                    ),
                ).rejects.toThrow('publish confirm timed out');

                expect(repository.getAll()[0].buildStatus).toBe(ProcessStatus.STARTED);
            });

            it('should throw BadRequestError when id is missing', async () => {
                await expect(
                    service.executeCommand(
                        MasterImageCommand.BUILD,
                        {},
                        createScopedActor({ realmScope: 'any' }),
                    ),
                ).rejects.toThrow(BadRequestError);
            });

            it('should throw EntityNotFoundError when image does not exist', async () => {
                await expect(
                    service.executeCommand(
                        MasterImageCommand.BUILD,
                        { id: 'nonexistent' },
                        createScopedActor({ realmScope: 'any' }),
                    ),
                ).rejects.toThrow(EntityNotFoundError);
            });

            it('should deny when actor lacks permission', async () => {
                await expect(
                    service.executeCommand(
                        MasterImageCommand.BUILD,
                        { id: 'mi-1' },
                        createDenyAllActor(),
                    ),
                ).rejects.toThrow(PermissionError);
            });
        });

        it('should throw BadRequestError for unknown command', async () => {
            await expect(
                service.executeCommand(
                    'unknown' as `${MasterImageCommand}`,
                    {},
                    createScopedActor({ realmScope: 'any' }),
                ),
            ).rejects.toThrow(BadRequestError);
        });
    });

    describe('delete', () => {
        it('should delete with correct permission', async () => {
            const image = createTestMasterImage();

            repository.seed(image);

            const result = await service.delete(image.id, createScopedActor({ realmScope: 'any' }));

            expect(result.id).toBe(image.id);
            expect(repository.getAll()).toHaveLength(0);
        });

        it('should deny when actor lacks permission', async () => {
            const image = createTestMasterImage();

            repository.seed(image);

            await expect(
                service.delete(image.id, createDenyAllActor()),
            ).rejects.toThrow(PermissionError);
        });

        it('should throw EntityNotFoundError for missing entity', async () => {
            await expect(
                service.delete('nonexistent', createScopedActor({ realmScope: 'any' })),
            ).rejects.toThrow(EntityNotFoundError);
        });
    });

    describe('grant policy on a catalog row (realm: false)', () => {
        // a grant whose policy does not lower: every row is decided on its attributes, without a realm
        const createPolicyActor = () => createScopedActor({
            realmScope: 'own',
            policy: (attributes) => attributes.name !== 'hidden',
        });

        beforeEach(() => {
            repository.seed([
                createTestMasterImage({ id: 'mi-visible', name: 'visible' }),
                createTestMasterImage({ id: 'mi-hidden', name: 'hidden' }),
            ]);
        });

        it('should filter a list read by the policy', async () => {
            const result = await service.getMany({}, createPolicyActor());

            expect(result.data.map((item) => item.id)).toEqual(['mi-visible']);
        });

        it('should answer a record read the policy excludes as missing', async () => {
            const actor = createPolicyActor();

            await expect(service.getOne('mi-visible', actor)).resolves.toMatchObject({ id: 'mi-visible' });
            await expect(service.getOne('mi-hidden', actor)).rejects.toThrow(EntityNotFoundError);
        });

        it('should refuse to delete with a policy-narrowed grant', async () => {
            await expect(service.delete('mi-visible', createPolicyActor())).rejects.toThrow(PermissionDeniedError);
            expect(repository.getAll()).toHaveLength(2);
        });
    });

    // e.g. authup's realm_admin, which holds every global permission at `ownOrNull`
    it.each(['own', 'ownOrNull'] as const)('should refuse every write to a grant of realm scope %s', async (realmScope) => {
        repository.seed(createTestMasterImage({ id: 'mi-1' }));

        const actor = createScopedActor({ realmScope });

        await expect(service.executeCommand(MasterImageCommand.SYNC, {}, actor)).rejects.toThrow(PermissionDeniedError);
        await expect(service.executeCommand(MasterImageCommand.BUILD, { id: 'mi-1' }, actor)).rejects.toThrow(PermissionDeniedError);
        await expect(service.delete('mi-1', actor)).rejects.toThrow(PermissionDeniedError);
        expect(repository.getAll()).toHaveLength(1);
        expect(synchronizerDispatcher.getCallCount()).toBe(0);
        expect(builderDispatcher.getCallCount()).toBe(0);
    });
});
