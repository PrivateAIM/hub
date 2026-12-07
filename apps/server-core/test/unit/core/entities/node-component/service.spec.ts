/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { PermissionError } from '@authup/access';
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


// Registry projects are joined only for a grant reaching every realm.
function withUnboundedReach<T extends { permissionEvaluator: { setCompileResult(result: { verdict: 'allow' }): void } }>(actor: T): T {
    actor.permissionEvaluator.setCompileResult({ verdict: 'allow' });

    return actor;
}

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
            ['node.registryProject.registry.host', PermissionName.REGISTRY_READ],
        ])('should strip fields=%s without the related read permission', async (field, permissionName) => {
            const actor = withUnboundedReach(createAllowAllActor('realm-1'));

            actor.permissionEvaluator.setBehavior(({ method, ctx }) => {
                const names = Array.isArray(ctx.name) ? ctx.name : [ctx.name];

                if (method === 'preEvaluateOneOf' && names.includes(permissionName)) {
                    throw PermissionError.deniedAll(names);
                }
            });

            await service.getMany({ fields: field }, actor);
            expect(repository.findManyCalls[0].fields.value.map((f) => f.name)).not.toContain(field);

            await service.getMany({ fields: field }, withUnboundedReach(createAllowAllActor('realm-1')));
            expect(repository.findManyCalls[1].fields.value.map((f) => f.name)).toContain(field);
        });
    });
});
