/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

// @vitest-environment happy-dom

import { injectStore, install as installAuthup } from '@authup/client-web-kit';
import { createFakeClient as createFakeAuthupClient } from '@authup/core-http-kit/testing';
import { install } from '@privateaim/client-vue';
import type { FakeRequest } from '@privateaim/core-http-kit/testing';
import { createFakeClient } from '@privateaim/core-http-kit/testing';
import { PermissionName } from '@privateaim/kit';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import vuecs from '@vuecs/core';
import installOverlays, { VCAlertDialogProvider } from '@vuecs/overlays';
import { createPinia } from 'pinia';
import {
    afterEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import {
    Suspense,
    defineComponent,
    h,
    ref,
} from 'vue';
import { RouterView, createMemoryHistory, createRouter } from 'vue-router';
import ProjectFrame from '../../pages/projects/[id].vue';
import AnalysesFrame from '../../pages/projects/[id]/analyses.vue';
import IncomingPage from '../../pages/projects/[id]/analyses/in.vue';
import AnalysesPage from '../../pages/projects/[id]/analyses/index.vue';

const DATES = { createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z' };

const PROJECT = {
    ...DATES,
    id: 'p1',
    name: 'project',
    realmId: 'r1',
    analyses: 1,
};

const ANALYSIS = {
    ...DATES,
    id: 'a1',
    name: 'analysis',
    realmId: 'r1',
    projectId: PROJECT.id,
    nodes: 1,
    configurationLocked: true,
    buildStatus: 'executed',
};

const REQUEST = {
    ...DATES,
    id: 'an1',
    analysisId: ANALYSIS.id,
    analysisRealmId: 'r1',
    analysis: ANALYSIS,
    nodeId: 'n1',
    nodeRealmId: 'r1',
    approvalStatus: null as string | null,
};

const noop = () => undefined;

const isCount = (request: FakeRequest) => /page\[limit\]=[01](&|$)/.test(decodeURIComponent(request.url));

/** The project frame with its analyses pages, as the router nests them. */
async function mountPage(path: string, permissions: string[]) {
    let analyses = [ANALYSIS];
    let requests = [REQUEST];

    const answer = <T>(rows: T[]) => ({ data: rows, meta: { total: rows.length } });

    const client = createFakeClient({
        handlers: {
            'GET /projects/:id': () => ({ data: PROJECT, meta: {} }),
            'GET /project-nodes': () => answer([]),
            'GET /analysis-buckets': () => answer([]),
            'GET /analyses': () => answer(analyses),
            'GET /analysis-nodes': (request) => {
                const url = decodeURIComponent(request.url);

                // the other decisions count nothing
                return answer(isCount(request) && /approved|rejected/.test(url) ? [] : requests);
            },
            'POST /analysis-nodes/:id': (request) => {
                requests = [{ ...REQUEST, ...(request.body as { approvalStatus: string }) }];

                return { data: requests[0], meta: {} };
            },
            'DELETE /analyses/:id': () => {
                analyses = [];
                requests = [];

                return { data: ANALYSIS, meta: {} };
            },
        },
    });

    const authupClient = createFakeAuthupClient({
        handlers: {
            'POST /token/introspect': () => ({
                active: true,
                sub: `user-${permissions.join('-')}`,
                sub_kind: 'user',
                name: 'user',
                realm_id: 'r1',
                realm_name: 'one',
                scope: 'global',
                exp: Math.floor(Date.now() / 1000) + 3600,
                permissions: permissions.map((name) => ({ name, realm_scope: 'any' })),
            }),
            'POST /authorization/check': () => permissions.map((name) => ({ name, targetRealms: ['r1', null] })),
        },
    });

    const pinia = createPinia();
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [{
            path: '/projects/:id',
            name: 'projects-id',
            component: ProjectFrame,
            children: [{
                path: 'analyses',
                component: AnalysesFrame,
                children: [
                    { path: '', component: AnalysesPage },
                    { path: 'in', component: IncomingPage },
                ],
            }],
        }, { path: '/:rest(.*)', component: { render: () => null } }],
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
            components: { NuxtPage: RouterView },
            plugins: [
                pinia,
                router,
                vuecs,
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
                    pinia,
                }],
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
        settle,
        wrapper,
        /** Forget the requests so far. */
        reset: () => client.requests.splice(0),
        /** The number of the first tile. */
        getFirstTile: () => wrapper.find('dl dd').text(),
        getLinks: (label: string) => wrapper.findAll(`nav[aria-label="${label}"] a`)
            .map((link) => link.text().replace(/\s+/g, ' ')),
    };
}

describe('the analyses pages of a project', () => {
    enableAutoUnmount(afterEach);

    it('should show table, tiles and badge without a deleted analysis', async () => {
        const page = await mountPage('/projects/p1/analyses', [
            PermissionName.ANALYSIS_DELETE,
            PermissionName.ANALYSIS_APPROVE,
        ]);

        expect(page.wrapper.findAll('tbody tr')).toHaveLength(1);
        expect(page.getLinks('Direction')).toEqual(['Outgoing', 'Incoming 1']);

        page.reset();

        await page.wrapper.find('tbody button').trigger('click');
        await page.settle();

        const confirm = [...document.body.querySelectorAll<HTMLButtonElement>('[role="alertdialog"] button')].at(-1);

        confirm!.click();

        await vi.waitFor(() => {
            expect(page.getLinks('Direction')).toEqual(['Outgoing', 'Incoming']);
        }, { timeout: 3_000 });
        await page.settle();

        const urls = page.client.requests.map((request) => `${request.method} ${request.url.split('?')[0]}`);

        expect(urls.some((url) => /^DELETE .*analyses\/a1$/.test(url))).toBe(true);
        expect(page.client.requests.some((request) => request.method === 'GET' &&
            /analyses\?/.test(request.url) && !isCount(request))).toBe(true);
        expect(page.wrapper.text()).not.toContain(ANALYSIS.name);
        expect(page.wrapper.text()).toContain('No analyses yet');
        expect(page.getFirstTile()).toBe('0');
    });

    it.each(['approve', 'reject'])('should show table, tiles and badge after the command "%s"', async (command) => {
        const page = await mountPage('/projects/p1/analyses/in', [PermissionName.ANALYSIS_APPROVE]);

        expect(page.getLinks('Direction')).toEqual(['Incoming 1']);

        page.reset();

        const button = page.wrapper.findAll('tbody button').find((el) => el.text().includes(command));

        expect(button!.attributes('disabled')).toBeUndefined();

        await button!.trigger('click');
        await page.settle();

        const reads = page.client.requests.filter((request) => request.method === 'GET' && /analysis-nodes\?/.test(request.url));

        expect(reads.filter((request) => !isCount(request))).toHaveLength(1);
        expect(reads.filter((request) => isCount(request))).toHaveLength(3);
        expect(page.wrapper.find('tbody').text()).toContain(command === 'approve' ? 'Approved' : 'Rejected');
    });

    it('should link only the pages the user may open', async () => {
        const reader = await mountPage('/projects/p1/analyses', [PermissionName.ANALYSIS_READ]);

        expect(reader.getLinks('Project').at(-1)).toMatch(/^Analyses/);
        expect(reader.getLinks('Direction')).toEqual(['Outgoing']);

        const approver = await mountPage('/projects/p1/analyses/in', [PermissionName.ANALYSIS_APPROVE]);

        expect(approver.wrapper.find('nav[aria-label="Project"] a[href="/projects/p1/analyses/in"]').exists()).toBe(true);
        expect(approver.getLinks('Direction')).toEqual(['Incoming 1']);

        const other = await mountPage('/projects/p1', [PermissionName.PROJECT_UPDATE]);

        expect(other.getLinks('Project').join()).not.toContain('Analyses');
    });
});
