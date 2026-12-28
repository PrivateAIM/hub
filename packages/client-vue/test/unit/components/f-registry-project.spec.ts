/*
 * Copyright (c) 2026.
 *  Author Peter Placzek (tada5hi)
 *  For the full copyright and license information,
 *  view the LICENSE file that was distributed with this source code.
 */

import type { RealmScope } from '@authup/access';
import { realmScopeMatches } from '@authup/access';
import { injectStore } from '@authup/client-web-kit';
import { RegistryAPICommand } from '@privateaim/core-kit';
import { fakeResponse } from '@privateaim/core-http-kit/testing';
import { PermissionName } from '@privateaim/kit';
import { VCButton } from '@vuecs/button';
import { VCAlert } from '@vuecs/elements';
import { flushPromises } from '@vue/test-utils';
import { Suspense, defineComponent, h } from 'vue';
import { describe, expect, it } from 'vitest';
import FRegistryProject from '../../../src/components/registry-project/FRegistryProject';
import { mountClientVueComponent } from '../../utils';

const PROJECT_ID = 'registry-project-1';

const OWN_REALM = 'own-realm-id';

type MountRegistryProjectOptions = {
    /** The viewer's grants, REGISTRY_MANAGE at every realm by default. */
    grants?: Partial<Record<`${PermissionName}`, `${RealmScope}`>>,
    /** Realm of the project. */
    realmId?: string | null,
    /** Whether the server hands the secret out to the viewer. */
    secretReadable?: boolean
};

async function mountRegistryProject({
    grants = { [PermissionName.REGISTRY_MANAGE]: 'any' },
    realmId = null,
    secretReadable = true,
}: MountRegistryProjectOptions = {}) {
    // FRegistryProject resolves its entity in an async setup.
    const Host = defineComponent({
        setup(_props, { expose }) {
            const store = injectStore();

            store.accessToken = 'token';

            expose({ store });

            return () => h(Suspense, null, { default: () => h(FRegistryProject, { entityId: PROJECT_ID }) });
        },
    });

    const mounted = mountClientVueComponent(Host, {}, {
        authup: {
            'POST /token/introspect': () => ({
                active: true,
                sub: `registry-project-${JSON.stringify(grants)}`,
                sub_kind: 'user',
                name: 'viewer',
                realm_id: OWN_REALM,
                realm_name: 'own',
                scope: 'global',
                exp: Math.floor(Date.now() / 1000) + 3600,
                permissions: Object.entries(grants).map(([name, scope]) => ({ name, realm_scope: scope })),
            }),
            'POST /authorization/check': ({ body }: { body?: any }) => {
                const asked = Array.isArray(body.targetRealms) ? body.targetRealms : [OWN_REALM, null];

                return Object.entries(grants)
                    .map(([name, scope]) => ({
                        name,
                        targetRealms: asked.filter((id: string | null) => realmScopeMatches(scope, id, OWN_REALM)),
                    }))
                    .filter(({ targetRealms }) => targetRealms.length > 0);
            },
        },
        core: {
            'GET /registry-projects/:id': ({ url }) => {
                const withSecret = decodeURIComponent(url).includes('accountSecret');

                if (withSecret && !secretReadable) {
                    return fakeResponse(403, { message: 'denied' });
                }

                return {
                    data: {
                        id: PROJECT_ID,
                        realmId,
                        externalName: 'project',
                        accountName: 'robot',
                        ...(withSecret ? { accountSecret: 'secret' } : {}),
                        webhookExists: false,
                    },
                    meta: {},
                };
            },
            'POST /services/:id/command': () => ({}),
        },
    });

    await (mounted.wrapper.vm as any).store.resolve();
    await flushPromises();

    return mounted;
}

describe('components/FRegistryProject', () => {
    it('should render Connect and Disconnect as centered alert actions', async () => {
        const { wrapper } = await mountRegistryProject();

        const alerts = wrapper.findAllComponents(VCAlert);

        expect(alerts).toHaveLength(2);

        for (const alert of alerts) {
            expect(alert.props('align')).toBe('center');
        }

        expect(alerts[0]!.findComponent(VCButton).text()).toContain('Connect');
        expect(alerts[1]!.findComponent(VCButton).text()).toContain('Disconnect');
    });

    it('should run the link and unlink commands from the alert actions', async () => {
        const { wrapper, coreClient } = await mountRegistryProject();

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

    it('should show the project without its secret to a viewer the server refuses it', async () => {
        const { wrapper } = await mountRegistryProject({
            grants: { [PermissionName.REGISTRY_MANAGE]: 'ownOrNull' },
            secretReadable: false,
        });

        expect(wrapper.find('input').element.value).toBe('project');
        expect(wrapper.text()).not.toContain('Account Secret');
        expect(wrapper.findAllComponents(VCButton)).toHaveLength(0);
    });

    it('should show the secret but no commands to a viewer whose grant ends at its realm', async () => {
        const { wrapper } = await mountRegistryProject({
            grants: { [PermissionName.REGISTRY_MANAGE]: 'own' },
            realmId: OWN_REALM,
        });

        expect(wrapper.text()).toContain('Account Secret');
        expect(wrapper.findAllComponents(VCButton)).toHaveLength(0);
    });

    it.each([
        ['any', null, true],
        ['any', 'foreign-realm-id', true],
        ['own', OWN_REALM, true],
        ['own', 'foreign-realm-id', false],
        ['ownOrNull', null, false],
    ] as const)('should offer the commands to a project manager of scope %s on a project of realm %s: %s', async (scope, realmId, offered) => {
        const { wrapper } = await mountRegistryProject({
            grants: { [PermissionName.REGISTRY_PROJECT_MANAGE]: scope },
            realmId,
            secretReadable: false,
        });

        expect(wrapper.findAllComponents(VCButton)).toHaveLength(offered ? 2 : 0);
    });

    // the server refuses a secret sent by a viewer who may not read it
    it.each([
        [true, 'secret'],
        [false, undefined],
    ])('should send the secret on connect only if it was readable (%s)', async (secretReadable, secret) => {
        const { wrapper, coreClient } = await mountRegistryProject({
            grants: { [PermissionName.REGISTRY_PROJECT_MANAGE]: 'any' },
            secretReadable,
        });

        await wrapper.findAllComponents(VCButton)[0]!.trigger('click');
        await flushPromises();

        const [request] = coreClient.requests.filter((item) => item.method === 'POST');

        expect((request!.body as Record<string, any>).secret).toBe(secret);
    });
});
