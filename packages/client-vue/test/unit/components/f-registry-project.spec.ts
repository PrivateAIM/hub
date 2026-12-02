/*
 * Copyright (c) 2026.
 *  Author Peter Placzek (tada5hi)
 *  For the full copyright and license information,
 *  view the LICENSE file that was distributed with this source code.
 */

import { RegistryAPICommand } from '@privateaim/core-kit';
import { VCButton } from '@vuecs/button';
import { VCAlert } from '@vuecs/elements';
import { flushPromises } from '@vue/test-utils';
import { Suspense, defineComponent, h } from 'vue';
import { describe, expect, it } from 'vitest';
import FRegistryProject from '../../../src/components/registry-project/FRegistryProject';
import { mountClientVueComponent } from '../../utils';

const PROJECT_ID = 'registry-project-1';

function mountRegistryProject() {
    // FRegistryProject resolves its entity in an async setup.
    const Host = defineComponent(() => () => h(Suspense, null, { default: () => h(FRegistryProject, { entityId: PROJECT_ID }) }));

    return mountClientVueComponent(Host, {}, {
        core: {
            'GET /registry-projects/:id': () => ({
                data: {
                    id: PROJECT_ID,
                    externalName: 'project',
                    accountName: 'robot',
                    accountSecret: '',
                    webhookExists: false,
                },
                meta: {},
            }),
            'POST /services/:id/command': () => ({}),
        },
    });
}

describe('components/FRegistryProject', () => {
    it('should render Connect and Disconnect as centered alert actions', async () => {
        const { wrapper } = mountRegistryProject();

        await flushPromises();

        const alerts = wrapper.findAllComponents(VCAlert);

        expect(alerts).toHaveLength(2);

        for (const alert of alerts) {
            expect(alert.props('align')).toBe('center');
        }

        expect(alerts[0]!.findComponent(VCButton).text()).toContain('Connect');
        expect(alerts[1]!.findComponent(VCButton).text()).toContain('Disconnect');
    });

    it('should run the link and unlink commands from the alert actions', async () => {
        const { wrapper, coreClient } = mountRegistryProject();

        await flushPromises();

        const alerts = wrapper.findAllComponents(VCAlert);

        await alerts[0]!.findComponent(VCButton).trigger('click');
        await flushPromises();
        await alerts[1]!.findComponent(VCButton).trigger('click');
        await flushPromises();

        const commands = coreClient.requests
            .filter((request) => request.method === 'POST')
            .map((request) => (request.body as Record<string, any>).command);

        expect(commands).toEqual([
            RegistryAPICommand.PROJECT_LINK,
            RegistryAPICommand.PROJECT_UNLINK,
        ]);
    });
});
