/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { injectStore, install as installAuthup } from '@authup/client-web-kit';
import { createFakeClient as createFakeAuthupClient } from '@authup/core-http-kit/testing';
import { install, provideSocketManager } from '@privateaim/client-vue';
import type { FakeClient } from '@privateaim/core-http-kit/testing';
import type { FakeClient as FakeTelemetryClient } from '@privateaim/telemetry-kit/testing';
import { flushPromises, mount } from '@vue/test-utils';
import vuecs from '@vuecs/core';
import installOverlays, { ToastManager, VCAlertDialogProvider, provideToastManager } from '@vuecs/overlays';
import { VCTable, VCTableLoading } from '@vuecs/table';
import { createPinia } from 'pinia';
import type { App } from 'vue';
import {
    Suspense,
    defineComponent,
    h,
    ref,
} from 'vue';
import type { RouteRecordRaw } from 'vue-router';
import { RouterView, createMemoryHistory, createRouter } from 'vue-router';
import ProjectFrame from '../../pages/projects/[id].vue';
import { OfflineClientManager, createEventEmitter } from './socket';

const noop = () => undefined;

export type MountProjectPageOptions = {
    client: FakeClient,
    telemetryClient?: FakeTelemetryClient,
    path: string,
    permissions: string[],
    /** How far these permissions reach, every realm unless set. */
    realmScope?: 'any' | 'own',
    /** The pages below the project frame, as the router nests them. */
    routes: RouteRecordRaw[],
    /** Pages outside of the frame. */
    pages?: RouteRecordRaw[],
};

/**
 * Open a page of a project in its frame, as a user of the realm `r1` with
 * these permissions.
 */
export async function mountProjectPage(options: MountProjectPageOptions) {
    const {
        client,
        pages = [],
        path,
        permissions,
        realmScope = 'any',
        routes,
        telemetryClient,
    } = options;

    const authupClient = createFakeAuthupClient({
        handlers: {
            'POST /token/introspect': () => ({
                active: true,
                sub: `user-${permissions.join('-')}-${realmScope}`,
                sub_kind: 'user',
                name: 'user',
                realm_id: 'r1',
                realm_name: 'one',
                scope: 'global',
                exp: Math.floor(Date.now() / 1000) + 3600,
                permissions: permissions.map((name) => ({ name, realm_scope: realmScope })),
            }),
            'POST /authorization/check': ({ body }: { body?: any }) => {
                const asked : (string | null)[] = Array.isArray(body?.targetRealms) ? body.targetRealms : ['r1', null];
                const targetRealms = asked.filter((id) => realmScope === 'any' || id === 'r1');

                return targetRealms.length > 0 ? permissions.map((name) => ({ name, targetRealms })) : [];
            },
        },
    });

    const manager = new OfflineClientManager({ url: 'http://fake.test', options: { autoConnect: false } });
    const toasts = new ToastManager();
    const pinia = createPinia();
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [{
            path: '/projects/:id',
            name: 'projects-id',
            component: ProjectFrame,
            children: routes,
        }, ...pages, { path: '/:rest(.*)', component: { render: () => null } }],
    });

    await router.push(path);

    const wrapper = mount(defineComponent({
        setup() {
            const store = injectStore();

            const ready = ref(false);

            store.accessToken = 'token';
            // as the route guard does before a page opens
            store.resolve().then(() => {
                ready.value = true;
            });

            return () => (ready.value ?
                [h(Suspense, () => h('div', [h(RouterView)])), h(VCAlertDialogProvider)] :
                undefined);
        },
    }), {
        attachTo: document.body,
        global: {
            // an unknown icon is fetched from the network
            stubs: { VCIcon: true },
            // what the Nuxt modules register
            components: {
                NuxtPage: RouterView,
                VCTable,
                VCTableLoading,
            },
            plugins: [
                pinia,
                router,
                vuecs,
                // before the overlays, which else bring their own
                { install: (app: App) => provideToastManager(toasts, app) },
                installOverlays,
                [{ install: installAuthup }, {
                    baseURL: 'http://authup.fake.test',
                    httpClient: authupClient,
                    pinia,
                    isServer: true,
                    cookieGet: noop,
                    cookieSet: noop,
                    cookieUnset: noop,
                }],
                [{ install }, {
                    coreURL: 'http://core.fake.test',
                    storageURL: 'http://storage.fake.test',
                    telemetryURL: 'http://telemetry.fake.test',
                    coreHTTPClient: client,
                    telemetryHTTPClient: telemetryClient,
                    pinia,
                }],
                { install: (app: App) => provideSocketManager(manager, app) },
            ],
        },
    });

    const settle = async () => {
        for (let i = 0; i < 10; i++) {
            await flushPromises();
        }
    };

    await settle();

    return {
        client,
        emit: createEventEmitter(manager),
        router,
        settle,
        toasts,
        wrapper,
        /** Forget the requests so far. */
        reset: () => client.requests.splice(0),
        getLinks: (label: string) => wrapper.findAll(`nav[aria-label="${label}"] a`)
            .map((link) => link.text().replace(/\s+/g, ' ')),
    };
}
