/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

// @vitest-environment happy-dom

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
} from 'vitest';
import { defineComponent, h, ref } from 'vue';
import EntityActivity from '../../components/entity-activity/EntityActivity.vue';
import type { EntityActivityLoadFn } from '../../components/entity-activity/types';
import ProjectsPage from '../../pages/projects/index/index.vue';
import { mountProjectPage } from '../utils/project-pages';

const META = {
    from: '2026-12-23T00:00:00.000Z',
    to: '2026-12-29T14:00:00.000Z',
    bucket: 'day',
};

const createdAt = '2026-12-28T00:00:00.000Z';

const EVENTS = {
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
        ...META,
        total: 1203,
        retentionDays: 7,
    },
};

const stats = (total: number) => ({ data: [], meta: { ...META, total } });

type SuiteOptions = {
    events?: FakeHandler,
    total?: FakeHandler,
    permissions?: string[],
};

async function createSuite(options: SuiteOptions = {}) {
    const telemetryClient = createFakeTelemetryClient({ handlers: { 'GET /events/@stats': options.events ?? (() => EVENTS) } });
    const client = createFakeClient({
        handlers: {
            'GET /projects': () => ({
                data: [{
                    id: 'p1',
                    name: 'alpha',
                    analyses: 0,
                    updatedAt: createdAt,
                }],
                meta: { total: 1 },
            }),
            'GET /project-nodes': () => ({ data: [], meta: { total: 0 } }),
            'GET /projects/@stats': options.total ?? (() => stats(11)),
        },
    });
    const realmId = ref('r1');
    const load : EntityActivityLoadFn = (query) => client.project.getStats(query);

    const mountPath = async (path: string) => {
        const page = await mountProjectPage({
            client,
            telemetryClient,
            path,
            permissions: options.permissions ?? [PermissionName.EVENT_READ],
            pages: [
                { path: '/projects', component: ProjectsPage },
                {
                    path: '/host',
                    component: defineComponent(() => () => h(EntityActivity, {
                        type: 'project',
                        load,
                        realmId: realmId.value,
                    })),
                },
            ],
            routes: [],
        });

        return {
            ...page,
            getBoxes: () => page.wrapper.findAll('.vc-stat-card').map((box) => box.text().replace(/\s+/g, ' ')),
            getWindows: () => page.wrapper.findAll('[role="radiogroup"] [role="radio"], [role="radiogroup"] input'),
        };
    };

    const getURLs = (requests: { url: string }[]) => requests
        .map(({ url }) => decodeURIComponent(url))
        .filter((url) => url.includes('@stats'));

    return {
        getEventURLs: () => getURLs(telemetryClient.requests),
        getTotalURLs: () => getURLs(client.requests),
        mountPath,
        realmId,
    };
}

enableAutoUnmount(afterEach);

describe('the activity above the projects', () => {
    it('should count what the audit log saw next to the total', async () => {
        const {
            getEventURLs,
            getTotalURLs,
            mountPath,
        } = await createSuite();
        const { getBoxes, wrapper } = await mountPath('/projects');

        expect(getBoxes()).toEqual([
            'Total11all time',
            'Created3in 7 days',
            'Updated1,200in 7 days',
            'Deleted0in 7 days',
        ]);

        const html = wrapper.html();

        expect(html.indexOf('all time')).toBeLessThan(html.indexOf('<table'));

        expect(getTotalURLs()).toHaveLength(1);
        expect(getTotalURLs()[0]).toContain("eq(realmId,'r1')");
        expect(getEventURLs()).toHaveLength(1);
        expect(getEventURLs()[0]).toContain("eq(scope,'entity'),eq(refType,'project'),eq(realmId,'r1')");
    });

    it('should disable a window past the retention and tell why', async () => {
        const { mountPath } = await createSuite();
        const { wrapper } = await mountPath('/projects');

        expect(wrapper.findAll('[title="The audit log keeps these records for 7 days."]').map((el) => el.text()))
            .toEqual(['Last 30 days', 'Last 90 days']);
    });

    it('should read only the events again for another window', async () => {
        const {
            getEventURLs,
            getTotalURLs,
            mountPath,
        } = await createSuite();
        const {
            getBoxes,
            getWindows,
            settle,
        } = await mountPath('/projects');

        await getWindows()[0]!.trigger('click');
        await settle();

        expect(getEventURLs()).toHaveLength(2);
        expect(getEventURLs()[1]).toContain('bucket(createdAt,hour)');
        expect(getTotalURLs()).toHaveLength(1);
        expect(getBoxes()[1]).toBe('Created3in 24 hours');
    });

    it('should show the total alone without the permission to read events', async () => {
        const { getEventURLs, mountPath } = await createSuite({ permissions: [PermissionName.PROJECT_CREATE] });
        const { getBoxes, getWindows } = await mountPath('/projects');

        expect(getBoxes()).toEqual(['Total11all time']);
        expect(getWindows()).toHaveLength(0);
        expect(getEventURLs()).toHaveLength(0);
    });

    it.each([403, 500])('should show the total and the list when the events answer %i', async (status) => {
        const { mountPath } = await createSuite({ events: () => fakeResponse(status) });
        const {
            getBoxes,
            toasts,
            wrapper,
        } = await mountPath('/projects');

        expect(getBoxes()).toEqual(['Total11all time']);
        expect(wrapper.find('tbody').text()).toContain('alpha');
        expect(toasts.entries.value).toHaveLength(0);
    });

    it('should show the list alone when nothing can be counted', async () => {
        const { mountPath } = await createSuite({ events: () => fakeResponse(500), total: () => fakeResponse(500) });
        const {
            getBoxes,
            toasts,
            wrapper,
        } = await mountPath('/projects');

        expect(getBoxes()).toEqual([]);
        expect(wrapper.find('tbody').text()).toContain('alpha');
        expect(toasts.entries.value).toHaveLength(0);
    });

    it('should dim the old numbers until those of the new realm are there, and drop a late answer', async () => {
        const answers = new Map<string, (value: unknown) => void>();
        const { mountPath, realmId } = await createSuite({
            total: ({ url }) => {
                const [, realm] = decodeURIComponent(url).match(/eq\(realmId,'(\w+)'\)/)!;

                return realm === 'r1' ? stats(11) : new Promise((resolve) => {
                    answers.set(realm!, resolve);
                });
            },
        });
        const {
            getBoxes,
            settle,
            wrapper,
        } = await mountPath('/host');

        expect(wrapper.find('.opacity-60').exists()).toBe(false);

        realmId.value = 'r2';
        await settle();

        expect(getBoxes()[0]).toBe('Total11all time');
        expect(wrapper.find('.opacity-60').exists()).toBe(true);

        realmId.value = 'r3';
        await settle();
        answers.get('r3')!(stats(3));
        await settle();
        answers.get('r2')!(stats(2));
        await settle();

        expect(getBoxes()[0]).toBe('Total3all time');
        expect(wrapper.find('.opacity-60').exists()).toBe(false);
    });

    it('should not show the numbers of one realm under another when the read fails', async () => {
        const { mountPath, realmId } = await createSuite({
            events: ({ url }) => (decodeURIComponent(url).includes("'r1'") ? EVENTS : fakeResponse(500)),
            total: ({ url }) => stats(decodeURIComponent(url).includes("'r1'") ? 11 : 4),
        });
        const { getBoxes, settle } = await mountPath('/host');

        expect(getBoxes()).toHaveLength(4);

        realmId.value = 'r2';
        await settle();

        expect(getBoxes()).toEqual(['Total4all time']);
    });
});
