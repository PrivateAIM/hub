/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

// @vitest-environment happy-dom

import { injectStore, install as installAuthup } from '@authup/client-web-kit';
import { createFakeClient as createFakeAuthupClient } from '@authup/core-http-kit/testing';
import { EntityDefaultEventName } from '@authup/core-kit';
import { ClientManager } from '@authup/core-realtime-kit';
import { install, provideSocketManager } from '@privateaim/client-vue';
import { createFakeClient } from '@privateaim/core-http-kit/testing';
import { DomainType, buildDomainChannelName, buildDomainNamespaceName } from '@privateaim/core-kit';
import { buildDomainEventFullName } from '@privateaim/kit';
import { createPinia } from 'pinia';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import { createApp, defineComponent, ref } from 'vue';
import type { ProjectAnalyses } from '../../composables/types';
import { useProjectAnalyses } from '../../composables/project-analyses';

const noop = () => undefined;

// Hands out real, never-connected sockets; acks resolve at once.
class OfflineClientManager extends ClientManager {
    override async connect(namespace?: string) {
        const socket = this.inject(namespace);

        socket.emitWithAck = async () => undefined;

        return socket;
    }
}

function mountSuite() {
    const manager = new OfflineClientManager({ url: 'http://fake.test', options: { autoConnect: false } });
    const client = createFakeClient({ handlers: { 'GET /analyses': () => ({ data: [], meta: { total: 14 } }) } });
    const stored = ref<number | undefined>();
    const pinia = createPinia();
    let output: ProjectAnalyses | undefined;

    const app = createApp(defineComponent({
        setup() {
            injectStore().setRealmManagement({ id: 'r1', name: 'one' });
            output = useProjectAnalyses({ projectId: 'p1', stored: () => stored.value });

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

    const emit = (event: `${EntityDefaultEventName}`, projectId: string) => {
        const listeners = manager
            .inject(buildDomainNamespaceName('r1'))
            .listeners(buildDomainEventFullName(DomainType.ANALYSIS, event));

        for (const listener of listeners) {
            listener({
                data: { id: 'not-in-any-list', projectId },
                meta: {
                    event,
                    refType: DomainType.ANALYSIS,
                    refId: 'not-in-any-list',
                    roomName: buildDomainChannelName(DomainType.ANALYSIS),
                },
            });
        }
    };

    return {
        analyses: output!,
        app,
        client,
        emit,
        stored,
    };
}

describe('useProjectAnalyses', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('should count once mounted', async () => {
        const {
            analyses,
            app,
            client,
        } = mountSuite();

        await vi.advanceTimersByTimeAsync(10);

        expect(client.requests).toHaveLength(4);
        expect(analyses.counts.value.analyses).toBe(14);
        expect(analyses.revision.value).toBe(0);

        app.unmount();
    });

    it.each([
        EntityDefaultEventName.CREATED,
        EntityDefaultEventName.UPDATED,
        EntityDefaultEventName.DELETED,
    ])('should refresh on a "%s" event of the project, for an analysis in no list', async (event) => {
        const {
            analyses,
            app,
            client,
            emit,
        } = mountSuite();

        await vi.advanceTimersByTimeAsync(10);

        emit(event, 'p2');
        await vi.advanceTimersByTimeAsync(6_000);
        expect(client.requests).toHaveLength(4);

        // a burst is one refresh
        emit(event, 'p1');
        emit(event, 'p1');
        await vi.advanceTimersByTimeAsync(6_000);

        expect(client.requests).toHaveLength(8);
        expect(analyses.revision.value).toBe(1);

        app.unmount();
    });

    it('should refresh when the stored counter changes, not when the project is first read', async () => {
        const {
            app,
            client,
            stored,
        } = mountSuite();

        stored.value = 14;
        await vi.advanceTimersByTimeAsync(6_000);
        expect(client.requests).toHaveLength(4);

        stored.value = 13;
        await vi.advanceTimersByTimeAsync(6_000);
        expect(client.requests).toHaveLength(8);

        app.unmount();
    });

    it('should cancel a pending refresh on unmount', async () => {
        const {
            app,
            client,
            emit,
        } = mountSuite();

        await vi.advanceTimersByTimeAsync(10);
        emit(EntityDefaultEventName.UPDATED, 'p1');
        app.unmount();
        await vi.advanceTimersByTimeAsync(6_000);

        expect(client.requests).toHaveLength(4);
    });
});
