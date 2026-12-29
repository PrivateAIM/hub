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
import { createPinia } from 'pinia';
import { createApp, defineComponent } from 'vue';
import { OfflineClientManager, createEventEmitter } from './socket';

const noop = () => undefined;

/**
 * Run a composable in the setup of an app that has a fake core client and
 * offline sockets, and manages the realm `r1`.
 */
export function mountComposable<T>(client: FakeClient, setup: () => T) {
    const manager = new OfflineClientManager({ url: 'http://fake.test', options: { autoConnect: false } });
    const pinia = createPinia();
    const outputs: T[] = [];

    const app = createApp(defineComponent({
        setup() {
            injectStore().setRealmManagement({ id: 'r1', name: 'one' });
            outputs.push(setup());

            return () => null;
        },
    }));

    app.use(pinia);
    app.use({ install: installAuthup }, {
        baseURL: 'http://authup.fake.test',
        httpClient: createFakeAuthupClient(),
        pinia,
        isServer: true,
        cookieGet: noop,
        cookieSet: noop,
        cookieUnset: noop,
    });
    app.use({ install }, {
        coreURL: 'http://core.fake.test',
        storageURL: 'http://storage.fake.test',
        telemetryURL: 'http://telemetry.fake.test',
        coreHTTPClient: client,
        pinia,
    });
    provideSocketManager(manager, app);
    app.mount(document.createElement('div'));

    const emit = createEventEmitter(manager);

    return {
        app,
        emit,
        output: outputs[0]!,
    };
}
