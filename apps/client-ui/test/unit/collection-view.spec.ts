/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

// @vitest-environment happy-dom

import { createFakeClient, fakeResponse } from '@privateaim/core-http-kit/testing';
import { ToastManager, provideToastManager } from '@vuecs/overlays';
import { describe, expect, it } from 'vitest';
import {
    createApp,
    defineComponent,
    ref,
    shallowRef,
} from 'vue';
import { useCollectionViewList } from '../../composables/collection-view';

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
