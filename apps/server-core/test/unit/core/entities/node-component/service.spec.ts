/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { PermissionError } from '@authup/access';
import { PermissionDeniedError } from '@privateaim/errors';
import { PermissionName } from '@privateaim/kit';
import { createAllowAllActor } from '@privateaim/server-test-kit';
import {
    beforeEach,
    describe,
    expect,
    it,
} from 'vitest';
import { NodeComponentService } from '../../../../../src/core/entities/node-component/service.ts';
import { FakeNodeRepository } from '../node/fake-repository.ts';
import { FakeNodeComponentRepository } from './fake-repository.ts';

describe('NodeComponentService', () => {
    let repository: FakeNodeComponentRepository;
    let service: NodeComponentService;

    beforeEach(() => {
        repository = new FakeNodeComponentRepository(new FakeNodeRepository());
        service = new NodeComponentService({ repository });
    });

    describe('getMany', () => {
        // A dotted field is joined and selected without an include, so the
        // relation gate covers it like an include.
        it.each([
            ['node.registry.name', PermissionName.REGISTRY_READ],
            ['node.registryProject.accountName', PermissionName.REGISTRY_PROJECT_READ],
        ])('should require the related read permission for fields=%s', async (field, permissionName) => {
            const actor = createAllowAllActor('realm-1');

            actor.permissionEvaluator.setBehavior(({ method, ctx }) => {
                const names = Array.isArray(ctx.name) ? ctx.name : [ctx.name];

                if (method === 'preEvaluateOneOf' && names.includes(permissionName)) {
                    throw PermissionError.deniedAll(names);
                }
            });

            await expect(service.getMany({ fields: field }, actor)).rejects.toThrow(PermissionError);
            expect(repository.findManyCalls).toHaveLength(0);

            await expect(service.getMany({ fields: field }, createAllowAllActor('realm-1'))).resolves.toBeDefined();
        });

        it('should refuse an unmapped relation path reached through fields', async () => {
            await expect(service.getMany({ fields: 'node.registryProject.registry.host' }, createAllowAllActor('realm-1')))
                .rejects.toThrow(PermissionDeniedError);
        });
    });
});
