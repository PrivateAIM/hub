/*
 * Copyright (c) 2023-2024.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { isValidupError } from 'validup';
import { describe, expect, it } from 'vitest';
import { RegistryHookValidator } from '../../../../src/app/components';

function createPayload() : Record<string, any> {
    return {
        type: 'PUSH_ARTIFACT',
        occur_at: 1586922308,
        operator: 'admin',
        event_data: {
            resources: [
                {
                    digest: 'sha256:8a9e9863dbb6e10edb5adfe917c00da84e1700fa76e7ed02476aa6e6fb8ee0d8',
                    tag: 'latest',
                    resource_url: 'hub.harbor.com/test-webhook/debian:latest',
                },
            ],
            repository: {
                date_created: 1586922308,
                name: 'debian',
                namespace: 'test-webhook',
                repo_full_name: 'test-webhook/debian',
                repo_type: 'private',
            },
        },
    };
}

describe('src/components/registry/hook', () => {
    it('should validate hook schema', async () => {
        const payload = createPayload();

        const validator = new RegistryHookValidator();

        const output = await validator.run(payload);

        expect(output.type).toEqual('PUSH_ARTIFACT');
        expect(output.operator).toEqual('admin');
        expect(output.event_data.repository.name).toEqual('debian');
    });

    it('should report every invalid resource under its index', async () => {
        const payload = createPayload();
        const [resource] = payload.event_data.resources;

        payload.event_data.resources = [{ ...resource, tag: '' }, resource, { ...resource, tag: '' }];

        await expect(new RegistryHookValidator().run(payload)).rejects.toMatchObject({
            issues: [{
                path: ['event_data'],
                issues: [{
                    path: ['event_data', 'resources'],
                    issues: [
                        { path: ['event_data', 'resources', 0, 'tag'] },
                        { path: ['event_data', 'resources', 2, 'tag'] },
                    ],
                }],
            }],
        });
    });

    it('should refuse resources that are no list', async () => {
        const payload = { ...createPayload() };

        await expect(new RegistryHookValidator().run({
            ...payload,
            event_data: { ...payload.event_data, resources: 'none' },
        })).rejects.toSatisfy(isValidupError);
    });
});
