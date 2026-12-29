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
import { enableAutoUnmount } from '@vue/test-utils';
import {
    afterEach,
    describe,
    expect,
    it,
} from 'vitest';
import AdminPage from '../../pages/admin/index.vue';
import DashboardPage from '../../pages/index.vue';
import { mountProjectPage } from '../utils/project-pages';

const NODES = ['alpha', 'bravo'].map((name) => ({
    id: name,
    name,
    online: name === 'alpha',
    type: 'default',
}));

const HANDLERS : Record<string, FakeHandler> = {
    'GET /projects': () => ({ data: [], meta: { total: 0 } }),
    'GET /analyses': () => ({ data: [], meta: { total: 0 } }),
    'GET /analysis-nodes': () => ({ data: [], meta: { total: 0 } }),
    'GET /nodes': () => ({ data: NODES, meta: { total: 2 } }),
    'GET /node-components': ({ url }) => {
        const data = decodeURIComponent(url).includes('eq(status') ? [] : NODES.map((node) => ({
            id: `c-${node.id}`,
            nodeId: node.id,
            name: `storage-${node.id}`,
            status: 'ok',
            reportedAt: '2026-01-01T00:00:00.000Z',
        }));

        return { data, meta: { total: data.length } };
    },
    ...Object.fromEntries(['analyses', 'analysis-nodes', 'nodes', 'project-nodes'].map((name) => [
        `GET /${name}/@stats`,
        () => ({ data: [], meta: { total: 0 } }),
    ])),
};

const mountPage = (handlers: Record<string, FakeHandler> = {}, path = '/', permissions: string[] = []) => mountProjectPage({
    client: createFakeClient({ handlers: { ...HANDLERS, ...handlers } }),
    path,
    permissions,
    pages: [{ path: '/', component: DashboardPage }, { path: '/admin', component: AdminPage }],
    routes: [],
});

enableAutoUnmount(afterEach);

describe('the dashboard', () => {
    it('should show each entity next to its approvals', async () => {
        const { client, wrapper } = await mountPage();

        expect(wrapper.findAll('h2').map((el) => el.text())).toEqual([
            'Projects',
            'Project approvals',
            'Analyses',
            'Analysis approvals',
            'Nodes',
            'Analyses',
        ]);

        // the nodes are counted only
        expect(client.requests.filter(({ url }) => /\/(nodes|node-components)\?/.test(url))).toEqual([]);
    });

    it('should show only the total and the growth of the projects', async () => {
        const { wrapper } = await mountPage({ 'GET /projects': ({ url }) => ({ data: [{ id: 'p1' }], meta: { total: url.includes('createdAt') ? 2 : 11 } }) });
        const [projects, approvals] = wrapper.findAll('section');

        expect(projects!.text().replace(/\s+/g, ' ')).toBe('Projects11+2 in 30 days');
        expect(projects!.find('dl').exists()).toBe(false);
        expect(projects!.find('[aria-hidden]').exists()).toBe(false);
        expect(approvals!.find('dl').exists()).toBe(true);
    });

    it('should show no states where only the total is known', async () => {
        const { wrapper } = await mountPage({ 'GET /analysis-nodes': () => ({ data: [{ id: 'an1' }], meta: { total: 3 } }) });
        const getNumbers = (title: string) => wrapper.findAll('section')
            .find((el) => el.find('h2').text() === title)!
            .findAll('p span:first-child, dd')
            .map((el) => el.text());

        expect(getNumbers('Analysis approvals')).toEqual(['3', '–', '–', '–']);
        // nothing there is known to have no states
        expect(getNumbers('Project approvals')).toEqual(['0', '0', '0', '0']);
    });

    it('should name the steps of an analysis and tell the status of the current one', async () => {
        const analysis = {
            id: 'a1',
            name: 'a1',
            configurationLocked: true,
            buildStatus: 'executed',
            distributionStatus: 'executed',
            executionStatus: 'executing',
            executionProgress: 45,
            nodes: 2,
            nodesApproved: 2,
            updatedAt: '2026-01-01T00:00:00.000Z',
        };
        const { wrapper } = await mountPage({ 'GET /analyses': () => ({ data: [analysis], meta: { total: 1 } }) });
        const row = wrapper.find('tbody tr');

        expect(row.text()).toContain('Distribution');
        // the steps take the free width here
        expect(row.find('td:nth-child(2) > *').classes().filter((name) => name.startsWith('max-w-'))).toEqual([]);

        // the names say it to the eye, the header to screen readers
        const header = wrapper.findAll('thead th')[1]!;

        expect(header.text()).toBe('Progress');
        expect(header.find('.sr-only').text()).toBe('Progress');
        expect(row.find('[data-status]').text()).toBe('45%');
        expect(row.find('[data-status]').classes()).toContain('text-info-700');
        expect(row.findAll('.sr-only').map((el) => el.text())).toContain('Execution: 45%');
    });

    it('should leave out a card the user may not read', async () => {
        const { wrapper } = await mountPage({ 'GET /project-nodes/@stats': () => fakeResponse(403) });
        const titles = wrapper.findAll('h2').map((el) => el.text());

        expect(titles).not.toContain('Project approvals');
        expect(titles.slice(0, 4)).toEqual(['Projects', 'Analyses', 'Analysis approvals', 'Nodes']);
    });

    it('should welcome a user who may read nothing', async () => {
        const { toasts, wrapper } = await mountPage(Object.fromEntries(
            Object.keys(HANDLERS).map((key) => [key, () => fakeResponse(403)]),
        ));

        expect(wrapper.findAll('h2').map((el) => el.text())).toEqual(['Welcome to the FLAME Hub']);
        expect(toasts.entries.value).toHaveLength(0);
    });
});

describe('the admin start page', () => {
    const mountAdmin = (permissions: string[], handlers?: Record<string, FakeHandler>) => mountPage(handlers, '/admin', permissions);

    it('should show the nodes only to who may open their pages', async () => {
        const refused = await mountAdmin([PermissionName.MASTER_IMAGE_MANAGE]);

        expect(refused.wrapper.find('h1').text()).toBe('Admin');
        expect(refused.wrapper.find('h2').exists()).toBe(false);
        expect(refused.client.requests).toEqual([]);

        const { wrapper } = await mountAdmin([PermissionName.NODE_UPDATE]);

        expect(wrapper.find('h2').text()).toBe('Node health');
        expect(wrapper.findAll('button[aria-pressed]')).toHaveLength(2);
    });

    it('should hide the nodes the server refuses', async () => {
        const forbid = () => fakeResponse(403);
        const { toasts, wrapper } = await mountAdmin([PermissionName.NODE_UPDATE], {
            'GET /nodes': forbid,
            'GET /node-components': forbid,
        });

        expect(wrapper.find('h1').exists()).toBe(true);
        expect(wrapper.find('h2').exists()).toBe(false);
        expect(toasts.entries.value).toHaveLength(0);
    });

    it('should tell when the nodes could not be loaded', async () => {
        const { toasts, wrapper } = await mountAdmin([PermissionName.NODE_UPDATE], { 'GET /nodes': () => fakeResponse(500) });

        expect(wrapper.text()).toContain('The nodes are not available.');
        expect(toasts.entries.value).toHaveLength(1);
    });

    it('should open the node picked in the grid', async () => {
        const { settle, wrapper } = await mountAdmin([PermissionName.NODE_UPDATE]);
        const tile = wrapper.findAll<HTMLButtonElement>('button[aria-pressed]').find((el) => el.text().includes('bravo'))!;

        expect(wrapper.text()).toContain('storage-alpha');

        // a native button in the tab order: the browser turns Enter and Space into a click
        expect(tile.element.tabIndex).toBe(0);
        tile.element.focus();
        expect(document.activeElement).toBe(tile.element);
        tile.element.click();
        await settle();

        expect(tile.attributes('aria-pressed')).toBe('true');
        expect(wrapper.text()).toContain('storage-bravo');
        expect(wrapper.text()).not.toContain('storage-alpha');
        // only what changes with the choice is announced
        expect(wrapper.find('[aria-live]').text()).toMatch(/^bravo\s*Offline$/);
    });

    describe('with more nodes than a page holds', () => {
        const nodes = Array.from({ length: 60 }, (_el, index) => ({
            id: `n${index}`,
            name: `node-${index}`,
            online: true,
            type: 'default',
        }));

        async function mountMany() {
            const state : { answer?: () => unknown } = {};
            const page = await mountAdmin([PermissionName.NODE_UPDATE], {
                'GET /nodes': async (request) => {
                    const offset = Number(/page\[offset\]=(\d+)/.exec(decodeURIComponent(request.url))?.[1] ?? 0);

                    return (offset > 0 && await state.answer?.()) ||
                        { data: nodes.slice(offset, offset + 50), meta: { total: nodes.length } };
                },
                'GET /node-components': () => ({ data: [], meta: { total: 0 } }),
            });

            return {
                ...page,
                getButton: () => page.wrapper.findAll<HTMLButtonElement>('button').find((el) => el.text().includes('Show more')),
                state,
            };
        }

        it('should lead the focus to the first new tile', async () => {
            const {
                client,
                getButton,
                settle,
                state,
                wrapper,
            } = await mountMany();
            const gate = Promise.withResolvers<void>();

            state.answer = () => gate.promise;

            const { element } = getButton()!;

            element.focus();
            element.click();
            await settle();

            // still there and focused, but another press does nothing
            expect(document.activeElement).toBe(element);
            expect(element.getAttribute('aria-disabled')).toBe('true');
            element.click();
            await settle();
            expect(client.requests.filter(({ url }) => decodeURIComponent(url).includes('page[offset]=50'))).toHaveLength(1);

            gate.resolve();
            await settle();

            expect(getButton()).toBeUndefined();
            expect(wrapper.findAll('button[aria-pressed]')).toHaveLength(60);
            expect(document.activeElement?.textContent).toContain('node-50');
        });

        it('should leave the focus where the user moved it meanwhile', async () => {
            const {
                getButton, 
                settle, 
                state, 
                wrapper, 
            } = await mountMany();
            const gate = Promise.withResolvers<void>();

            state.answer = () => gate.promise;
            getButton()!.element.focus();
            getButton()!.element.click();
            await settle();

            const link = wrapper.find<HTMLElement>('a[href="/admin/nodes"]').element;

            link.focus();
            gate.resolve();
            await settle();

            expect(wrapper.findAll('button[aria-pressed]')).toHaveLength(60);
            expect(document.activeElement).toBe(link);
        });

        it('should keep the focus on the button when the page could not be loaded', async () => {
            const {
                getButton, 
                settle, 
                state, 
            } = await mountMany();

            state.answer = () => fakeResponse(500);

            const { element } = getButton()!;

            element.focus();
            element.click();
            await settle();

            expect(document.activeElement).toBe(element);
            expect(element.getAttribute('aria-disabled')).toBe('false');
        });
    });
});
