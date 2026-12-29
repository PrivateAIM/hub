/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

// @vitest-environment happy-dom

import { provideCoreHTTPClient } from '@privateaim/client-vue';
import type { FakeHandler } from '@privateaim/core-http-kit/testing';
import { createFakeClient, fakeResponse } from '@privateaim/core-http-kit/testing';
import {
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import {
    createApp,
    defineComponent,
    nextTick,
    shallowRef,
} from 'vue';
import { countFinishedNodes, useFinishedNodes } from '../../composables/finished-nodes';

type Row = { id: string };

function mountSuite(handler: FakeHandler, initial?: Row[]) {
    const client = createFakeClient({ handlers: { 'GET /analysis-nodes': handler } });
    const rows = shallowRef(initial);
    let output: ReturnType<typeof useFinishedNodes> | undefined;

    const app = createApp(defineComponent({
        setup() {
            output = useFinishedNodes(() => rows.value);

            return () => null;
        },
    }));

    provideCoreHTTPClient(client, app);
    app.mount(document.createElement('div'));

    return {
        app,
        client,
        getFinishedNodes: output!,
        rows,
    };
}

const flush = () => new Promise((resolve) => {
    setTimeout(resolve, 5);
});

describe('countFinishedNodes', () => {
    it('should count the rows per analysis', () => {
        expect(countFinishedNodes([])).toEqual(new Map());
        expect(countFinishedNodes([
            { analysisId: 'a' },
            { analysisId: 'b' },
            { analysisId: 'a' },
        ])).toEqual(new Map([['a', 2], ['b', 1]]));
    });
});

describe('useFinishedNodes', () => {
    it('should count a page of rows with one request', async () => {
        const { client, getFinishedNodes } = mountSuite(
            () => ({ data: [{ analysisId: 'a' }, { analysisId: 'a' }], meta: { total: 2 } }),
            [{ id: 'a' }, { id: 'b' }],
        );

        expect(getFinishedNodes('a')).toBeUndefined();
        await flush();

        expect(client.requests).toHaveLength(1);
        expect(getFinishedNodes('a')).toBe(2);
        expect(getFinishedNodes('b')).toBe(0);
        // not on the page: unknown, not zero
        expect(getFinishedNodes('c')).toBeUndefined();
    });

    it('should send no request without rows', async () => {
        const { client, rows } = mountSuite(() => ({ data: [], meta: { total: 0 } }));

        await flush();
        rows.value = [];
        await flush();

        expect(client.requests).toHaveLength(0);
    });

    it('should drop the late answer of an earlier page', async () => {
        const first = Promise.withResolvers<void>();
        let requests = 0;

        const { getFinishedNodes, rows } = mountSuite(async () => {
            requests++;

            if (requests === 1) {
                await first.promise;

                return { data: [{ analysisId: 'a' }], meta: { total: 1 } };
            }

            return { data: [{ analysisId: 'b' }], meta: { total: 1 } };
        }, [{ id: 'a' }]);

        await nextTick();
        rows.value = [{ id: 'b' }];
        await flush();
        first.resolve();
        await flush();

        expect(getFinishedNodes('a')).toBeUndefined();
        expect(getFinishedNodes('b')).toBe(1);
    });

    it('should read every page of the answer', async () => {
        const nodes = [
            ...Array.from({ length: 60 }, () => ({ analysisId: 'a' })),
            { analysisId: 'b' },
        ];
        const { client, getFinishedNodes } = mountSuite((request) => {
            const offset = Number(/page\[offset\]=(\d+)/.exec(decodeURIComponent(request.url))?.[1] ?? 0);

            return { data: nodes.slice(offset, offset + 50), meta: { total: nodes.length } };
        }, [{ id: 'a' }, { id: 'b' }]);

        await flush();

        expect(client.requests).toHaveLength(2);
        expect(getFinishedNodes('a')).toBe(60);
        expect(getFinishedNodes('b')).toBe(1);
    });

    it('should leave the numbers unknown when they may not be read', async () => {
        const { client, getFinishedNodes } = mountSuite(() => fakeResponse(403), [{ id: 'a' }]);

        await flush();

        expect(client.requests).toHaveLength(1);
        expect(getFinishedNodes('a')).toBeUndefined();
    });

    it('should keep the numbers when a reload fails', async () => {
        let status = 200;
        const {
            client, 
            getFinishedNodes, 
            rows, 
        } = mountSuite(
            () => (status === 200 ?
                { data: [{ analysisId: 'a' }], meta: { total: 1 } } :
                fakeResponse(status)),
            [{ id: 'a' }],
        );

        await flush();
        status = 403;
        rows.value = [{ id: 'a' }];
        await vi.waitFor(() => expect(client.requests).toHaveLength(2));
        await flush();

        expect(getFinishedNodes('a')).toBe(1);
    });
});
