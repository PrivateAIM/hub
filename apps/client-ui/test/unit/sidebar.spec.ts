/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

// @vitest-environment happy-dom

import { injectStore, install as installAuthup } from '@authup/client-web-kit';
import { createFakeClient } from '@authup/core-http-kit/testing';
import { PermissionName } from '@privateaim/kit';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import vuecs from '@vuecs/core';
import installNavigation from '@vuecs/navigation';
import { createPinia } from 'pinia';
import { defineComponent, h } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import {
    afterEach,
    describe,
    expect,
    it,
} from 'vitest';
import Sidebar from '../../components/layout/sidebar.vue';

const noop = () => undefined;

async function settle() {
    for (let i = 0; i < 10; i++) {
        await flushPromises();
    }
}

/** The sidebar of the admin section, for a user who may manage nodes. */
async function mountSidebar() {
    const permissions = [PermissionName.NODE_UPDATE];
    const pinia = createPinia();
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [{ path: '/:rest(.*)', component: { render: () => null } }],
    });

    await router.push('/admin/nodes');

    let store: ReturnType<typeof injectStore> | undefined;

    const wrapper = mount(defineComponent({
        setup() {
            store = injectStore();
            store.accessToken = 'token';

            return () => h(Sidebar);
        },
    }), {
        global: {
            stubs: {
                PageRealmSwitcher: true,
                PageSessionRow: true,
                VCCountdown: true,
                VCIcon: true,
            },
            plugins: [
                pinia,
                router,
                vuecs,
                installNavigation,
                [{ install: installAuthup }, {
                    baseURL: 'http://authup.fake.test',
                    httpClient: createFakeClient({
                        handlers: {
                            'POST /token/introspect': () => ({
                                active: true,
                                sub: 'user',
                                sub_kind: 'user',
                                name: 'user',
                                realm_id: 'r1',
                                realm_name: 'one',
                                scope: 'global',
                                exp: Math.floor(Date.now() / 1000) + 3600,
                                permissions: permissions.map((name) => ({ name, realm_scope: 'any' })),
                            }),
                            'POST /authorization/check': () => permissions
                                .map((name) => ({ name, targetRealms: ['r1', null] })),
                        },
                    }),
                    pinia,
                    isServer: true,
                    cookieGet: noop,
                    cookieSet: noop,
                    cookieUnset: noop,
                }],
            ],
        },
    });

    await settle();

    return { store: store!, wrapper };
}

describe('sidebar', () => {
    enableAutoUnmount(afterEach);

    // The resolver reads the session after an `await`, so only the `:watch`
    // sources bring the items up to date.
    it('should follow the permissions when the managed realm changes', async () => {
        const { store, wrapper } = await mountSidebar();

        expect(wrapper.text()).toContain('Nodes');

        store.permissionEvaluator.setPermissions([]);
        store.setRealmManagement({ id: 'r2', name: 'two' });
        await settle();

        expect(wrapper.text()).not.toContain('Nodes');

        store.permissionEvaluator.setPermissions([{ name: PermissionName.NODE_UPDATE }]);
        store.setRealmManagement({ id: 'r1', name: 'one' });
        await settle();

        expect(wrapper.text()).toContain('Nodes');
    });
});
