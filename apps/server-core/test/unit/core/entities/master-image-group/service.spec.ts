/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { PermissionError } from '@authup/access';
import { EntityNotFoundError, PermissionDeniedError } from '@privateaim/errors';
import type { MasterImageGroup } from '@privateaim/core-kit';
import { PermissionName } from '@privateaim/kit';
import {
    beforeEach,
    describe,
    expect,
    it,
} from 'vitest';
import { MasterImageGroupService } from '../../../../../src/core/entities/master-image-group/service.ts';
import {
    FakeEntityRepository,
    createAllowAllActor,
    createDenyAllActor,
    createScopedActor,
} from '@privateaim/server-test-kit';

const READ_PERMISSIONS = [PermissionName.MASTER_IMAGE_GROUP_READ, PermissionName.MASTER_IMAGE_GROUP_MANAGE];

function createTestMasterImageGroup(overrides?: Partial<MasterImageGroup>): MasterImageGroup {
    return {
        id: 'mig-1',
        name: 'test-group',
        path: '/path/to/group',
        virtualPath: 'group/path',
        createdAt: new Date(),
        updatedAt: new Date(),
        ...overrides,
    };
}

describe('MasterImageGroupService', () => {
    let repository: FakeEntityRepository<MasterImageGroup>;
    let service: MasterImageGroupService;

    beforeEach(() => {
        repository = new FakeEntityRepository<MasterImageGroup>();
        service = new MasterImageGroupService({ repository });
    });

    describe('getMany', () => {
        it('should return paginated results', async () => {
            repository.seed([
                createTestMasterImageGroup({ id: 'mig-1' }),
                createTestMasterImageGroup({ id: 'mig-2' }),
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
            repository.seed(createTestMasterImageGroup());

            const actor = createAllowAllActor();
            const result = await service.getOne('mig-1', actor);

            expect(result.id).toBe('mig-1');
            expect(actor.permissionEvaluator.preEvaluateOneOfCalls[0]).toEqual({ name: READ_PERMISSIONS });
            expect(actor.permissionEvaluator.compileCalls[0]).toMatchObject({ name: READ_PERMISSIONS, realm: false });
        });

        it('should throw EntityNotFoundError for missing entity', async () => {
            await expect(service.getOne('nonexistent', createAllowAllActor())).rejects.toThrow(EntityNotFoundError);
        });

        it('should reject without a read permission', async () => {
            repository.seed(createTestMasterImageGroup());

            await expect(service.getOne('mig-1', createDenyAllActor())).rejects.toThrow(PermissionError);
        });
    });

    describe('delete', () => {
        it('should delete with correct permission', async () => {
            repository.seed(createTestMasterImageGroup());

            const result = await service.delete('mig-1', createScopedActor({ realmScope: 'any' }));

            expect(result.id).toBe('mig-1');
            expect(repository.getAll()).toHaveLength(0);
        });

        it('should deny when actor lacks permission', async () => {
            repository.seed(createTestMasterImageGroup());

            await expect(
                service.delete('mig-1', createDenyAllActor()),
            ).rejects.toThrow(PermissionError);
        });

        it('should throw EntityNotFoundError for missing entity', async () => {
            await expect(
                service.delete('nonexistent', createScopedActor({ realmScope: 'any' })),
            ).rejects.toThrow(EntityNotFoundError);
        });

        it('should preserve entity id after removal', async () => {
            repository.seed(createTestMasterImageGroup());

            const result = await service.delete('mig-1', createScopedActor({ realmScope: 'any' }));

            expect(result.id).toBe('mig-1');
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
                createTestMasterImageGroup({ id: 'mig-visible', name: 'visible' }),
                createTestMasterImageGroup({ id: 'mig-hidden', name: 'hidden' }),
            ]);
        });

        it('should filter a list read by the policy', async () => {
            const result = await service.getMany({}, createPolicyActor());

            expect(result.data.map((item) => item.id)).toEqual(['mig-visible']);
        });

        it('should answer a record read the policy excludes as missing', async () => {
            const actor = createPolicyActor();

            await expect(service.getOne('mig-visible', actor)).resolves.toMatchObject({ id: 'mig-visible' });
            await expect(service.getOne('mig-hidden', actor)).rejects.toThrow(EntityNotFoundError);
        });

        it('should refuse to delete with a policy-narrowed grant', async () => {
            await expect(service.delete('mig-visible', createPolicyActor())).rejects.toThrow(PermissionDeniedError);
            expect(repository.getAll()).toHaveLength(2);
        });
    });

    // e.g. authup's realm_admin, which holds every global permission at `ownOrNull`
    it.each(['own', 'ownOrNull'] as const)('should refuse every write to a grant of realm scope %s', async (realmScope) => {
        repository.seed(createTestMasterImageGroup({ id: 'mig-1' }));

        const actor = createScopedActor({ realmScope });

        await expect(service.delete('mig-1', actor)).rejects.toThrow(PermissionDeniedError);
        expect(repository.getAll()).toHaveLength(1);
    });
});
