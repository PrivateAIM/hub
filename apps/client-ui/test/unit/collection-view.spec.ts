/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

// @vitest-environment happy-dom

import { createFakeClient, fakeResponse } from '@privateaim/core-http-kit/testing';
import { ToastManager, provideToastManager } from '@vuecs/overlays';
import {
    afterEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import {
    createApp,
    defineComponent,
    h,
    ref,
    shallowRef,
} from 'vue';
import CollectionReload from '../../components/collection/CollectionReload.vue';
import { useCollectionViewList } from '../../composables/collection/view';

function mountSuite() {
    let status = 200;

    const client = createFakeClient({
        handlers: {
            'GET /analyses': () => (status === 200 ?
                { data: [], meta: { total: 0 } } :
                fakeResponse(status, { message: 'failed' })),
        },
    });

    const list = shallowRef({
        load: async () => {
            await client.analysis.getMany();
        },
    });
    const pagination = {
        page: ref(1),
        limit: ref(10),
        offset: ref(0),
    };
    const outputs: ReturnType<typeof useCollectionViewList>[] = [];
    const toasts = new ToastManager();

    const app = createApp(defineComponent({
        setup() {
            // only these fields of the pagination are read
            outputs.push(useCollectionViewList({ pagination } as Parameters<typeof useCollectionViewList>[0], ref({}), list));

            return () => null;
        },
    }));

    provideToastManager(toasts, app);
    app.mount(document.createElement('div'));

    return {
        reload: outputs[0]!.reload,
        toasts,
        answer: (value: number) => {
            status = value;
        },
    };
}

describe('useCollectionViewList', () => {
    it('should report a lasting failure once', async () => {
        const {
            answer, 
            reload, 
            toasts, 
        } = mountSuite();

        answer(500);
        expect(await reload()).toBe(false);
        expect(await reload()).toBe(false);
        expect(toasts.entries.value).toHaveLength(1);

        answer(200);
        expect(await reload()).toBe(true);

        answer(500);
        await reload();
        expect(toasts.entries.value).toHaveLength(2);
    });

    it('should not report a missing permission', async () => {
        const {
            answer, 
            reload, 
            toasts, 
        } = mountSuite();

        answer(403);
        expect(await reload()).toBe(false);
        expect(toasts.entries.value).toHaveLength(0);
    });
});

describe('CollectionReload', () => {
    afterEach(() => {
        vi.useRealTimers();
    });

    it('should give up waiting for a busy list once unmounted', async () => {
        vi.useFakeTimers();

        const revision = ref(0);
        const loads: unknown[] = [];
        // a slot hands out a snapshot: the last one stays busy
        const list = {
            busy: true,
            load: async (input: unknown) => {
                loads.push(input);
            },
        };
        const pagination = {
            page: ref(1),
            limit: ref(10),
            offset: ref(0),
        };

        const app = createApp(defineComponent(() => () => h(CollectionReload, {
            // only these fields of the view are read
            view: { pagination, pending: ref(false) } as InstanceType<typeof CollectionReload>['$props']['view'],
            list,
            revision: revision.value,
        })));

        provideToastManager(new ToastManager(), app);
        app.mount(document.createElement('div'));

        revision.value++;
        await vi.advanceTimersByTimeAsync(200);

        expect(vi.getTimerCount()).toBe(1);

        app.unmount();
        await vi.advanceTimersByTimeAsync(200);

        expect(vi.getTimerCount()).toBe(0);
        expect(loads).toHaveLength(0);
    });
});
