/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

// @vitest-environment happy-dom

import { AStatsWindowSwitch } from '@authup/client-web-admin';
import type { FakeHandler } from '@privateaim/core-http-kit/testing';
import { createFakeClient, fakeResponse } from '@privateaim/core-http-kit/testing';
import { PermissionName } from '@privateaim/kit';
import { createFakeClient as createFakeTelemetryClient } from '@privateaim/telemetry-kit/testing';
import { enableAutoUnmount } from '@vue/test-utils';
import {
    afterEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import {
    createSSRApp,
    defineComponent,
    h,
    nextTick,
    ref,
} from 'vue';
import { renderToString } from 'vue/server-renderer';
import EntityActivity from '../../components/entity-activity/EntityActivity.vue';
import type { EntityCountQuery } from '../../composables/entity-counts';
import NodesPage from '../../pages/admin/nodes/index/index.vue';
import RegistriesPage from '../../pages/admin/registry/index/index.vue';
import { mountProjectPage } from '../utils/project-pages';

const createdAt = '2026-12-28T00:00:00.000Z';

const buildEvents = (retentionDays = 7) => ({
    data: [
        {
            createdAt,
            name: 'created',
            count: 2,
        },
        {
            createdAt: '2026-12-29T00:00:00.000Z',
            name: 'created',
            count: 1,
        },
        {
            createdAt,
            name: 'updated',
            count: 1200,
        },
    ],
    meta: {
        from: '2026-12-23T00:00:00.000Z',
        to: '2026-12-29T14:00:00.000Z',
        bucket: 'day',
        total: 1203,
        retentionDays,
    },
});

const isCount = (url: string) => /page\[limit\]=1(&|$)/.test(url);
const isHourly = (url: string) => decodeURIComponent(url).includes('bucket(createdAt,hour)');

type SuiteOptions = {
    events?: FakeHandler,
    count?: FakeHandler,
    permissions?: string[],
    realmScope?: 'any' | 'own',
};

async function createSuite(options: SuiteOptions = {}) {
    const telemetryClient = createFakeTelemetryClient({ handlers: { 'GET /events/@stats': options.events ?? (() => buildEvents()) } });
    const names = ['alpha', 'beta'];

    const list : FakeHandler = (request) => {
        if (options.count && isCount(decodeURIComponent(request.url))) {
            return options.count(request);
        }

        return {
            data: names.map((name) => ({
                id: name,
                name,
                online: false,
                realmId: 'r1',
                createdAt,
                updatedAt: createdAt,
            })),
            meta: { total: names.length },
        };
    };

    const client = createFakeClient({
        handlers: {
            'GET /nodes': list,
            'GET /registries': list,
        },
    });
    const realmId = ref('r1');
    const count : EntityCountQuery = (page) => client.node.getMany({ filters: { realmId: realmId.value }, ...page });
    const render = () => h(EntityActivity, {
        type: 'node',
        count,
        realmId: realmId.value,
    });

    const mountPath = async (path: string) => {
        const page = await mountProjectPage({
            client,
            telemetryClient,
            path,
            permissions: options.permissions ?? [
                PermissionName.EVENT_READ,
            ],
            realmScope: options.realmScope,
            pages: [
                { path: '/admin/nodes', component: NodesPage },
                { path: '/admin/registry', component: RegistriesPage },
                { path: '/host', component: defineComponent(() => render) },
            ],
            routes: [],
        });

        return {
            ...page,
            getBoxes: () => page.wrapper.findAll('.vc-stat-card').map((box) => box.text().replace(/\s+/g, ' ')),
            getWindows: () => page.wrapper.findAllComponents(AStatsWindowSwitch)
                .flatMap((el) => el.findAll('[role="radio"], input')),
        };
    };

    const getURLs = (requests: { url: string }[]) => requests.map(({ url }) => decodeURIComponent(url));

    return {
        getCountURLs: () => getURLs(client.requests).filter((url) => isCount(url)),
        getEventURLs: () => getURLs(telemetryClient.requests).filter((url) => url.includes('@stats')),
        mountPath,
        realmId,
        render,
    };
}

enableAutoUnmount(afterEach);

afterEach(() => {
    vi.useRealTimers();
});

describe.each([
    {
        path: '/admin/nodes',
        type: 'node',
        realm: "eq(realmId,'r1')",
    },
    {
        path: '/admin/registry',
        type: 'registry',
        realm: undefined,
    },
])('the activity on $path', ({
    path, 
    type, 
    realm, 
}) => {
    it('should count what the audit log saw next to the total', async () => {
        const {
            getCountURLs, 
            getEventURLs, 
            mountPath, 
        } = await createSuite();
        const { getBoxes, wrapper } = await mountPath(path);

        expect(getBoxes()).toEqual([
            'Total2all time',
            'Created3in 7 days',
            'Updated1,200in 7 days',
            'Deleted0in 7 days',
        ]);

        const html = wrapper.html();

        expect(html.indexOf('all time')).toBeLessThan(html.indexOf('<table'));

        expect(getCountURLs()).toHaveLength(1);
        expect(getEventURLs()).toHaveLength(1);
        expect(getEventURLs()[0]).toContain(`eq(scope,'entity'),eq(refType,'${type}')`);

        // the events of the rows the list shows
        for (const url of [...getCountURLs(), ...getEventURLs()]) {
            if (realm) {
                expect(url).toContain(realm);
            } else {
                expect(url).not.toContain('realmId');
            }
        }
    });

    it('should count again after a delete, past the cached answer', async () => {
        const {
            getCountURLs, 
            getEventURLs, 
            mountPath, 
        } = await createSuite();
        const {
            getBoxes, 
            settle, 
            wrapper, 
        } = await mountPath(path);

        vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
        wrapper.findComponent({ name: 'AEntityCollectionView' }).vm.$emit('deleted', { id: 'alpha' });
        await vi.advanceTimersByTimeAsync(2_000);
        vi.useRealTimers();
        await settle();

        expect(getCountURLs()).toHaveLength(2);
        expect(getEventURLs()).toHaveLength(2);
        expect(getEventURLs()[0]).not.toContain('lt(createdAt');
        expect(getEventURLs()[1]).toContain('lt(createdAt');
        expect(getBoxes()).toHaveLength(4);
    });

    it('should show the total alone without the permission to read events', async () => {
        const { getEventURLs, mountPath } = await createSuite({ permissions: [PermissionName.NODE_UPDATE] });
        const { getBoxes, getWindows } = await mountPath(path);

        expect(getBoxes()).toEqual(['Total2all time']);
        expect(getWindows()).toHaveLength(0);
        expect(getEventURLs()).toHaveLength(0);
    });

    it.each([403, 500])('should show the total and the list when the events answer %i', async (status) => {
        const { mountPath } = await createSuite({ events: () => fakeResponse(status) });
        const {
            getBoxes,
            getWindows,
            toasts,
            wrapper,
        } = await mountPath(path);

        expect(getBoxes()).toEqual(['Total2all time']);
        expect(getWindows()).toHaveLength(0);
        expect(wrapper.find('tbody').text()).toContain('alpha');
        expect(toasts.entries.value).toHaveLength(0);
    });
});

describe('the activity of an entity', () => {
    it.each([
        ['/admin/nodes', 4],
        // its events belong to no realm, so all it could show are zeros
        ['/admin/registry', 1],
    ])('should show on %s what a grant for the own realm reaches', async (path, boxes) => {
        const { getEventURLs, mountPath } = await createSuite({ realmScope: 'own' });
        const { getBoxes } = await mountPath(path);

        expect(getBoxes()).toHaveLength(boxes);
        expect(getEventURLs()).toHaveLength(boxes > 1 ? 1 : 0);
    });

    it('should show the total alone once a realm out of reach of the grant is managed', async () => {
        const {
            getEventURLs, 
            mountPath, 
            realmId, 
        } = await createSuite({ realmScope: 'own' });
        const {
            getBoxes, 
            getWindows, 
            settle, 
        } = await mountPath('/host');

        expect(getBoxes()).toHaveLength(4);

        realmId.value = 'r2';
        await settle();

        expect(getBoxes()).toEqual(['Total2all time']);
        expect(getWindows()).toHaveLength(0);
        expect(getEventURLs()).toHaveLength(1);

        realmId.value = 'r1';
        await settle();

        expect(getBoxes()).toHaveLength(4);
    });

    it('should ask for nothing in the server render', async () => {
        const {
            getCountURLs,
            getEventURLs,
            mountPath,
            render,
        } = await createSuite();
        const { wrapper } = await mountPath('/host');
        const before = [getCountURLs().length, getEventURLs().length];

        expect(before).toEqual([1, 1]);

        const app = createSSRApp({ render });

        // the signed-in user and the clients of the mounted app
        app._context.provides = wrapper.vm.$.appContext.provides;

        expect(await renderToString(app)).not.toContain('vc-stat-card');
        expect([getCountURLs().length, getEventURLs().length]).toEqual(before);
    });

    it('should disable a window past the retention and tell why', async () => {
        const { mountPath } = await createSuite();
        const { wrapper } = await mountPath('/host');

        expect(wrapper.findAll('[title="The audit log keeps these records for 7 days."]').map((el) => el.text()))
            .toEqual(['Last 30 days', 'Last 90 days']);
    });

    it('should fall back to a day when the retention is shorter than a week', async () => {
        const { getEventURLs, mountPath } = await createSuite({ events: ({ url }) => (isHourly(url) ? buildEvents(3) : fakeResponse(400)) });
        const { getBoxes, wrapper } = await mountPath('/host');

        expect(getEventURLs()).toHaveLength(2);
        expect(getBoxes()[1]).toBe('Created3in 24 hours');
        expect(wrapper.findAll('[title="The audit log keeps these records for 3 days."]').map((el) => el.text()))
            .toEqual(['Last 7 days', 'Last 30 days', 'Last 90 days']);
    });

    it('should fall back to a day when an answered week is longer than the retention', async () => {
        const { getEventURLs, mountPath } = await createSuite({ events: () => buildEvents(6) });
        const { getBoxes, wrapper } = await mountPath('/host');

        expect(getEventURLs()).toHaveLength(2);
        expect(isHourly(getEventURLs()[1]!)).toBe(true);
        expect(getBoxes()[1]).toBe('Created3in 24 hours');
        expect(wrapper.findAll('[title="The audit log keeps these records for 6 days."]').map((el) => el.text()))
            .toEqual(['Last 7 days', 'Last 30 days', 'Last 90 days']);
    });

    it('should ask no more when a day is refused as well', async () => {
        const { getEventURLs, mountPath } = await createSuite({ events: () => fakeResponse(400) });
        const { getBoxes } = await mountPath('/host');

        expect(getEventURLs()).toHaveLength(2);
        expect(getBoxes()).toEqual(['Total2all time']);
    });

    it('should read only the events again for another window, and keep the switch when that fails', async () => {
        const {
            getCountURLs, 
            getEventURLs, 
            mountPath, 
        } = await createSuite({ events: ({ url }) => (isHourly(url) ? fakeResponse(500) : buildEvents()) });
        const {
            getBoxes, 
            getWindows, 
            settle, 
        } = await mountPath('/host');

        await getWindows()[0]!.trigger('click');
        await settle();

        expect(getEventURLs()).toHaveLength(2);
        expect(getCountURLs()).toHaveLength(1);
        expect(getBoxes()).toEqual(['Total2all time']);

        await getWindows()[1]!.trigger('click');
        await settle();

        expect(getBoxes()).toHaveLength(4);
    });

    it('should show nothing when nothing can be counted', async () => {
        const { mountPath } = await createSuite({ events: () => fakeResponse(500), count: () => fakeResponse(500) });
        const { getBoxes, toasts } = await mountPath('/host');

        expect(getBoxes()).toEqual([]);
        expect(toasts.entries.value).toHaveLength(0);
    });

    it('should blank the events of one realm until those of another are there, but not for a window', async () => {
        const answers : ((value: unknown) => void)[] = [];
        const { mountPath, realmId } = await createSuite({
            events: ({ url }) => (decodeURIComponent(url).includes("'r1'") && !isHourly(url) ? buildEvents() : new Promise((resolve) => {
                answers.push(resolve);
            })),
        });
        const {
            getBoxes, 
            getWindows, 
            settle, 
        } = await mountPath('/host');

        realmId.value = 'r2';
        await nextTick();

        // the server is asked about the permission first
        expect(getBoxes()).toHaveLength(4);
        expect(getBoxes()[1]).toBe('Created–in 7 days');

        await settle();

        expect(answers).toHaveLength(1);
        expect(getBoxes()).toEqual(['Total2all time', 'Created–in 7 days', 'Updated–in 7 days', 'Deleted–in 7 days']);
        expect(getWindows().length).toBeGreaterThan(0);

        answers[0]!(buildEvents());
        await settle();

        expect(getBoxes()[1]).toBe('Created3in 7 days');

        await getWindows()[0]!.trigger('click');
        await settle();

        expect(answers).toHaveLength(2);
        expect(getBoxes()[1]).toMatch(/^Created3/);
    });

    it('should show no number of one realm under another, and drop a late answer', async () => {
        const answers = new Map<string, (value: unknown) => void>();
        const { mountPath, realmId } = await createSuite({
            events: ({ url }) => (decodeURIComponent(url).includes("'r1'") ? buildEvents() : fakeResponse(500)),
            count: ({ url }) => {
                const [, realm] = decodeURIComponent(url).match(/eq\(realmId,'(\w+)'\)/)!;

                return realm === 'r1' ? { data: [], meta: { total: 11 } } : new Promise((resolve) => {
                    answers.set(realm!, resolve);
                });
            },
        });
        const {
            getBoxes, 
            settle, 
            wrapper, 
        } = await mountPath('/host');

        expect(getBoxes()).toHaveLength(4);

        realmId.value = 'r2';
        await settle();

        expect(getBoxes()).toEqual(['Total–all time']);
        expect(wrapper.find('.opacity-60').exists()).toBe(true);

        realmId.value = 'r3';
        await settle();
        answers.get('r3')!({ data: [], meta: { total: 3 } });
        await settle();
        answers.get('r2')!({ data: [], meta: { total: 2 } });
        await settle();

        expect(getBoxes()).toEqual(['Total3all time']);
        expect(wrapper.find('.opacity-60').exists()).toBe(false);
    });
});
