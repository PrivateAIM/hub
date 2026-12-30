/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { FakeHandler, FakeRequest } from '@privateaim/core-http-kit/testing';
import { createFakeClient, fakeResponse } from '@privateaim/core-http-kit/testing';
import { describe, expect, it } from 'vitest';
import { effectScope, ref, watch } from 'vue';
import { createFailureReporter } from '../../composables/dashboard/read';
import { useNodeHealth } from '../../composables/entities/node/health';

type Component = {
    nodeId: string, 
    name: string, 
    status: string 
};

const buildName = (index: number) => `n${String(index).padStart(3, '0')}`;

function createSuite(options: {
    count?: number,
    errors?: string[],
    offline?: string[],
    silent?: string[],
    /** Answers a read of the nodes instead, if it returns anything. */
    intercept?: () => unknown,
    handlers?: Record<string, FakeHandler>,
} = {}) {
    const state = {
        errors: options.errors ?? [],
        offline: options.offline ?? [],
        removed: new Array<string>(),
        /** Whether the read of all components of the nodes shown fails. */
        failing: false,
    };
    const readNodes = () => Array.from({ length: options.count ?? 3 }, (_el, index) => ({
        id: buildName(index),
        name: buildName(index),
        hidden: false,
        online: !state.offline.includes(buildName(index)),
        type: 'default',
    })).filter((node) => !state.removed.includes(node.id));

    const readComponents = () : Component[] => readNodes()
        .filter((node) => !options.silent?.includes(node.id))
        .flatMap((node) => ['api', 'storage'].map((name) => ({
            id: `${node.id}-${name}`,
            nodeId: node.id,
            name,
            status: name === 'storage' && state.errors.includes(node.id) ? 'error' : 'ok',
        })));

    const paginate = <T>(rows: T[], request: FakeRequest) => {
        const url = decodeURIComponent(request.url);
        const limit = Number(/page\[limit\]=(\d+)/.exec(url)?.[1] ?? 0);
        const offset = Number(/page\[offset\]=(\d+)/.exec(url)?.[1] ?? 0);

        return { data: rows.slice(offset, offset + limit), meta: { total: rows.length } };
    };

    const client = createFakeClient({
        handlers: {
            'GET /nodes': async (request) => {
                if (request.url.includes('online')) {
                    return paginate(readNodes().filter((node) => node.online), request);
                }

                const id = /eq\(id,'(\w+)'\)/.exec(decodeURIComponent(request.url))?.[1];

                if (id) {
                    return paginate(readNodes().filter((node) => node.id === id), request);
                }

                return await options.intercept?.() ?? paginate(readNodes(), request);
            },
            'GET /node-components': (request) => {
                const url = decodeURIComponent(request.url);

                if (url.includes('eq(status,\'error\')')) {
                    return paginate(readComponents()
                        .filter((row) => row.status === 'error')
                        .map((row) => ({ ...row, node: readNodes().find((node) => node.id === row.nodeId) })), request);
                }

                if (state.failing) {
                    return fakeResponse(500);
                }

                return paginate(readComponents().filter((row) => url.includes(`'${row.nodeId}'`)), request);
            },
            ...options.handlers,
        },
    });

    const errors : unknown[] = [];
    const realmId = ref<string | undefined>('r1');
    const scope = effectScope();
    const health = scope.run(() => useNodeHealth({
        client,
        realmId,
        reporter: createFailureReporter((error) => {
            errors.push(error);
        }),
    }))!;

    return {
        client,
        errors,
        health,
        realmId,
        state,
        urls: (path: string) => client.requests
            .map((request) => decodeURIComponent(request.url))
            .filter((url) => url.includes(`test/${path}?`)),
    };
}

const flush = async () => {
    for (let i = 0; i < 20; i++) {
        await new Promise((resolve) => {
            setTimeout(resolve, 0);
        });
    }
};

describe('useNodeHealth', () => {
    it('should tell the state of every node', async () => {
        const { health } = createSuite({
            count: 4, 
            errors: ['n001', 'n002'], 
            offline: ['n002'], 
            silent: ['n003'], 
        });

        await health.load();

        expect(health.nodes.value.map((el) => el.health?.state)).toEqual(['healthy', 'error', 'offline', 'none']);
        expect(health.total.value).toBe(4);
        expect(health.online.value).toBe(3);
    });

    it('should open on the first faulty node that is online, else on the first', async () => {
        const faulty = createSuite({
            count: 5, 
            errors: ['n001', 'n003', 'n004'], 
            offline: ['n001'], 
        });

        await faulty.health.load();
        expect(faulty.health.selected.value?.node.id).toBe('n003');

        const healthy = createSuite();

        await healthy.health.load();
        expect(healthy.health.selected.value?.node.id).toBe('n000');
    });

    it('should ask for visible nodes, the faulty components first and at most 50 rows', async () => {
        const {
            client, 
            health, 
            urls, 
        } = createSuite({ count: 60, errors: ['n055'] });

        await health.load();

        const components = urls('node-components');

        expect(components[0]).toContain('eq(status,\'error\')');
        expect(components[0]).toContain('eq(node.hidden,\'false\')');
        expect(urls('nodes')[0]).toContain('eq(hidden,\'false\')');

        for (const { url } of client.requests) {
            expect(decodeURIComponent(url)).toMatch(url.includes('online') ? /page\[limit\]=1$/ : /page\[limit\]=50(&|$)/);
        }

        // the components of the nodes shown: 50 tiles and the faulty one, not of all 60
        const asked = new Set(components.slice(1).flatMap((url) => url.match(/n\d{3}/g) ?? []));

        expect(asked.size).toBe(51);
        expect(asked.has('n055')).toBe(true);
    });

    it('should show a selected node of a later page next to the others', async () => {
        const { health } = createSuite({ count: 60, errors: ['n055'] });

        await health.load();

        expect(health.selected.value?.node.id).toBe('n055');
        expect(health.nodes.value).toHaveLength(51);
        expect(health.selected.value?.components).toHaveLength(2);
        expect(health.remaining.value).toBe(10);

        await health.loadMore();

        expect(health.nodes.value).toHaveLength(60);
        expect(new Set(health.nodes.value.map((el) => el.node.id)).size).toBe(60);
        expect(health.remaining.value).toBe(0);
        expect(health.nodes.value.every((el) => el.health?.state)).toBe(true);
    });

    it('should keep the pages when a refresh takes over from loading more', async () => {
        const gate = Promise.withResolvers<void>();
        let reads = 0;
        const { health } = createSuite({
            count: 60,
            // the answers of the refresh come last
            intercept: async () => {
                reads++;

                if (reads > 3) {
                    await gate.promise;
                }
            },
        });

        await health.load();
        reads = 1;

        const more = health.loadMore();
        const refresh = health.load();

        await more;
        gate.resolve();
        await refresh;
        expect(health.nodes.value).toHaveLength(60);

        await health.load();
        expect(health.nodes.value).toHaveLength(60);
    });

    it('should try the same page again after loading more failed', async () => {
        let failing = false;
        const { health, urls } = createSuite({
            count: 120,
            intercept: () => (failing ? fakeResponse(500) : undefined),
        });

        await health.load();
        failing = true;
        await health.loadMore();
        expect(health.nodes.value).toHaveLength(50);

        failing = false;

        const { length } = urls('nodes');

        await health.loadMore();
        expect(health.nodes.value).toHaveLength(100);
        expect(urls('nodes').slice(length).filter((url) => !url.includes('online'))).toHaveLength(2);
    });

    it('should stop paging through faulty components once a later load took over', async () => {
        const gate = Promise.withResolvers<void>();
        let isFirst = true;
        const offsets : string[] = [];
        const { health } = createSuite({
            handlers: {
                'GET /node-components': async (request) => {
                    const url = decodeURIComponent(request.url);

                    if (!url.includes('eq(status')) {
                        return { data: [], meta: { total: 0 } };
                    }

                    if (isFirst) {
                        isFirst = false;
                        await gate.promise;

                        return {
                            data: [{
                                id: 'c1', 
                                nodeId: 'n000', 
                                status: 'error', 
                            }],
                            meta: { total: 100 }, 
                        };
                    }

                    offsets.push(url);

                    return { data: [], meta: { total: 0 } };
                },
            },
        });

        const first = health.load();

        await flush();
        await health.load();
        gate.resolve();
        await first;

        expect(offsets).toHaveLength(1);
    });

    it('should keep the choice of the user on a refresh', async () => {
        const { health, state } = createSuite();

        await health.load();
        health.select('n002');
        state.errors = ['n001'];
        await health.load();

        expect(health.selected.value?.node.id).toBe('n002');
        expect(health.nodes.value[1]!.health).toEqual({ state: 'error', errors: 1 });

        state.errors = [];
        await health.load();
        expect(health.nodes.value[1]!.health?.state).toBe('healthy');
    });

    it('should tell a new error although the components could not be read again', async () => {
        const { health, state } = createSuite();

        await health.load();
        expect(health.nodes.value[1]!.health?.state).toBe('healthy');

        state.errors = ['n001'];
        state.failing = true;
        await health.load();

        expect(health.nodes.value.map((el) => el.health?.state)).toEqual(['healthy', 'error', 'healthy']);
        // the last known ones stay
        expect(health.nodes.value[1]!.components).toHaveLength(2);
    });

    it('should drop a known error that is gone, although the components could not be read again', async () => {
        const { health, state } = createSuite({ errors: ['n001'], offline: ['n002'] });

        await health.load();
        expect(health.nodes.value[1]!.health?.state).toBe('error');

        state.errors = [];
        state.failing = true;
        await health.load();

        // what it is now, the components would have to tell
        expect(health.nodes.value.map((el) => el.health?.state)).toEqual(['healthy', undefined, 'offline']);
        expect(health.nodes.value[1]!.components).toBeUndefined();
    });

    it('should keep a selected node of a later page that has recovered', async () => {
        const {
            health, 
            state, 
            urls, 
        } = createSuite({ count: 60, errors: ['n055'] });

        await health.load();
        expect(health.selected.value?.node.id).toBe('n055');

        state.errors = [];

        const seen : (string | undefined)[] = [];
        const stop = watch(() => health.selected.value?.node.id, (id) => {
            seen.push(id);
        }, { flush: 'sync' });

        await health.load();
        await health.load();
        stop();

        expect(seen).toEqual([]);
        expect(health.selected.value?.health?.state).toBe('healthy');
        expect(health.nodes.value.map((el) => el.node.id)).toContain('n055');
        expect(health.remaining.value).toBe(10);
        expect(urls('nodes').some((url) => url.includes('eq(id,\'n055\')'))).toBe(true);

        // as it is now, not as it was
        state.offline = ['n055'];
        await health.load();
        expect(health.selected.value?.health?.state).toBe('offline');
    });

    it('should select another node once the selected one is gone', async () => {
        const { health, state } = createSuite({ count: 60, errors: ['n055'] });

        await health.load();
        state.errors = [];
        state.removed = ['n055'];
        await health.load();

        expect(health.selected.value?.node.id).toBe('n000');
        expect(health.nodes.value).toHaveLength(50);
    });

    it('should tell when nodes may not be read', async () => {
        const { errors, health } = createSuite({
            handlers: {
                'GET /nodes': () => fakeResponse(403),
                'GET /node-components': () => fakeResponse(403),
            },
        });

        await health.load();

        expect(health.forbidden.value).toBe(true);
        expect(errors).toEqual([]);
    });

    it('should not call a node healthy while its components are not known', async () => {
        const { errors, health } = createSuite({
            count: 2,
            offline: ['n001'],
            handlers: { 'GET /node-components': () => fakeResponse(500) },
        });

        await health.load();

        expect(health.nodes.value.map((el) => el.health?.state)).toEqual([undefined, 'offline']);
        expect(errors).toHaveLength(1);
    });

    it('should be busy until the slowest read has answered', async () => {
        const gate = Promise.withResolvers<void>();
        const { health } = createSuite({
            handlers: {
                'GET /node-components': async ({ url }) => {
                    if (decodeURIComponent(url).includes('eq(status')) {
                        await gate.promise;
                    }

                    return { data: [], meta: { total: 0 } };
                },
            },
        });

        expect(health.busy.value).toBe(false);

        const loading = health.load();

        await flush();
        // the tiles are there, but nothing tells yet how the nodes are
        expect(health.nodes.value.map((el) => el.health)).toEqual([undefined, undefined, undefined]);
        expect(health.busy.value).toBe(true);

        gate.resolve();
        await loading;
        expect(health.nodes.value.map((el) => el.health?.state)).toEqual(['none', 'none', 'none']);
        expect(health.busy.value).toBe(false);
    });

    it('should stay busy until the load that took over is done', async () => {
        const gate = Promise.withResolvers<void>();
        let reads = 0;
        const { health } = createSuite({
            intercept: async () => {
                reads++;

                if (reads > 1) {
                    await gate.promise;
                }
            },
        });

        const first = health.load();
        const second = health.load();

        await first;
        expect(health.busy.value).toBe(true);

        gate.resolve();
        await second;
        expect(health.busy.value).toBe(false);
    });

    it('should clear the nodes of another realm at once and drop its late answers', async () => {
        const pending : (() => void)[] = [];
        let delayed = true;
        const { health, realmId } = createSuite({
            handlers: {
                'GET /nodes': () => {
                    const answer = (id: string) => ({
                        data: [{
                            id, 
                            name: id, 
                            online: true, 
                            type: 'default', 
                        }],
                        meta: { total: 1 },
                    });

                    return delayed ?
                        new Promise((resolve) => {
                            pending.push(() => resolve(answer('old')));
                        }) :
                        answer('new');
                },
            },
        });

        const first = health.load();

        await flush();
        delayed = false;
        realmId.value = 'r2';
        await flush();
        expect(health.nodes.value.map((el) => el.node.id)).toEqual(['new']);

        pending.forEach((resolve) => resolve());
        await first;
        expect(health.nodes.value.map((el) => el.node.id)).toEqual(['new']);
        expect(health.selected.value?.node.id).toBe('new');

        realmId.value = 'r3';
        expect(health.nodes.value).toEqual([]);
        expect(health.selected.value).toBeUndefined();
    });
});
