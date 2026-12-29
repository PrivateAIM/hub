/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

// @vitest-environment happy-dom

import { EntityDefaultEventName } from '@authup/core-kit';
import type { FakeRequest } from '@privateaim/core-http-kit/testing';
import { createFakeClient, fakeResponse } from '@privateaim/core-http-kit/testing';
import type { ProjectNode } from '@privateaim/core-kit';
import { DomainType } from '@privateaim/core-kit';
import { PermissionName } from '@privateaim/kit';
import { enableAutoUnmount } from '@vue/test-utils';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import NodesPage from '../../pages/projects/[id]/nodes.vue';
import OverviewPage from '../../pages/projects/[id]/index.vue';
import SettingsPage from '../../pages/projects/[id]/settings.vue';
import { mountProjectPage } from '../utils/project-pages';

const DATES = { createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z' };

const PROJECT = {
    ...DATES,
    id: 'p1',
    name: 'project',
    realmId: 'r1',
    analyses: 0,
    nodes: 60,
};

const isCount = (request: FakeRequest) => /page\[limit\]=1(&|$)/.test(decodeURIComponent(request.url));

const buildName = (index: number) => `node-${String(index).padStart(3, '0')}`;

type SuiteOptions = {
    /** How many nodes the project has, 60 by default. */
    assigned?: number,
    path?: string,
    permissions?: string[],
    realmId?: string,
};

/** 70 visible nodes on a server with pages of 50; the project has the first 60. */
async function mountPage(options: SuiteOptions = {}) {
    const nodes = Array.from({ length: 70 }, (_el, index) => ({
        ...DATES,
        id: `n${index}`,
        name: buildName(index),
        type: 'default',
        realmId: 'r1',
        hidden: false,
    }));

    const project = { ...PROJECT, realmId: options.realmId ?? PROJECT.realmId };

    const attach = (nodeId: string) => ({
        ...DATES,
        id: `pn-${nodeId}`,
        projectId: PROJECT.id,
        projectRealmId: project.realmId,
        nodeId,
        nodeRealmId: 'r1',
        node: nodes.find((node) => node.id === nodeId),
        approvalStatus: null,
        comment: null,
    });

    let assigned = nodes.slice(0, options.assigned ?? 60).map((node) => attach(node.id));

    const refused = new Set<string>();
    const failure : { status?: number } = {};
    let gate: Promise<void> | undefined;

    const paginate = <T>(rows: T[], request: FakeRequest) => {
        const url = decodeURIComponent(request.url);
        const limit = Math.min(Number(/page\[limit\]=(\d+)/.exec(url)?.[1] ?? 50), 50);
        const offset = Number(/page\[offset\]=(\d+)/.exec(url)?.[1] ?? 0);

        return {
            data: rows.slice(offset, offset + limit),
            meta: {
                total: rows.length, 
                limit, 
                offset, 
            }, 
        };
    };

    const client = createFakeClient({
        handlers: {
            'GET /projects/:id': () => ({ data: { ...project }, meta: {} }),
            'POST /projects/:id': (request) => ({
                data: {
                    ...project, 
                    ...(request.body as object), 
                    updatedAt: '2026-01-02T00:00:00.000Z', 
                },
                meta: {},
            }),
            'GET /nodes': (request) => (failure.status ?
                fakeResponse(failure.status, { message: 'No answer' }) :
                paginate(nodes, request)),
            'GET /project-nodes': (request) => paginate(
                /approvalStatus/.test(decodeURIComponent(request.url)) && isCount(request) ? [] : assigned,
                request,
            ),
            'POST /project-nodes': async (request) => {
                const { nodeId } = request.body as Pick<ProjectNode, 'nodeId'>;

                await gate;

                if (refused.has(nodeId)) {
                    return fakeResponse(400, { message: 'Refused by the server' });
                }

                const entity = attach(nodeId);

                assigned = [...assigned, entity];

                return { data: entity, meta: {} };
            },
            'DELETE /project-nodes/:id': (request) => {
                const { id } = request.params;

                if (refused.has(id!)) {
                    return fakeResponse(403, { message: 'You are not permitted' });
                }

                assigned = assigned.filter((entity) => entity.id !== id);

                return { data: { id }, meta: {} };
            },
        },
    });

    const page = await mountProjectPage({
        client,
        path: options.path ?? '/projects/p1/nodes',
        permissions: options.permissions ?? [PermissionName.PROJECT_UPDATE],
        routes: [
            { path: '', component: OverviewPage },
            { path: 'nodes', component: NodesPage },
            { path: 'settings', component: SettingsPage },
        ],
    });

    const findButton = (scope: string, text: string) => [
        ...document.body.querySelectorAll<HTMLButtonElement>(`${scope} button`),
    ].find((el) => el.textContent?.includes(text));

    return {
        ...page,
        assignedIds: () => assigned.map((entity) => entity.nodeId),
        failure,
        findButton,
        click: async (scope: string, text: string) => {
            findButton(scope, text)!.click();
            await page.settle();
        },
        getCandidates: () => [...document.body.querySelectorAll('[role="dialog"] li label > span:first-child')]
            .map((el) => el.textContent),
        getDialog: () => document.body.querySelector('[role="dialog"]'),
        hold: () => {
            const { promise, resolve } = Promise.withResolvers<void>();

            gate = promise;

            return resolve;
        },
        refused,
        select: async (name: string) => {
            const label = [...document.body.querySelectorAll<HTMLLabelElement>('[role="dialog"] li label')]
                .find((el) => el.textContent?.includes(name));

            document.getElementById(label!.htmlFor)!.click();
            await page.settle();
        },
        type: async (text: string) => {
            const input = document.body.querySelector<HTMLInputElement>('[role="dialog"] input[type="search"]')!;

            input.value = text;
            input.dispatchEvent(new Event('input'));
            await page.settle();
        },
    };
}

enableAutoUnmount(afterEach);

describe('the nodes page of a project', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
    });

    it('should leave out every assigned node, also those of a later page', async () => {
        const page = await mountPage();

        await page.click('main, div', 'Add nodes');

        expect(page.getCandidates()).toEqual(Array.from({ length: 10 }, (_el, index) => buildName(60 + index)));

        // pages by offset need an order
        const reads = page.client.requests.filter((request) => /page\[limit\]=50/.test(decodeURIComponent(request.url)));

        expect(reads.length).toBeGreaterThanOrEqual(4);
        expect(reads.filter((request) => !request.url.includes('sort='))).toEqual([]);

        await page.type('node-05');
        expect(page.getCandidates()).toEqual([]);

        await page.type('065');
        expect(page.getCandidates()).toEqual([buildName(65)]);
    });

    it('should show an added node in tab, table and dialog', async () => {
        const page = await mountPage();

        expect(page.getLinks('Project')).toContain('Nodes 60');

        await page.click('div', 'Add nodes');
        await page.select(buildName(61));
        await page.select(buildName(63));
        await page.click('[role="dialog"]', 'Invite 2 nodes');

        expect(page.assignedIds().slice(60)).toEqual(['n61', 'n63']);
        expect(page.getDialog()).toBeNull();
        expect(page.getLinks('Project')).toContain('Nodes 62');
        expect(page.wrapper.text()).toContain('0 of 62 nodes approved the project.');

        await page.click('div', 'Add nodes');
        expect(page.getCandidates()).toHaveLength(8);
        expect(page.getCandidates()).not.toContain(buildName(61));
    });

    it('should read the nodes and count them once after an add', async () => {
        const page = await mountPage();

        await page.click('div', 'Add nodes');
        await page.select(buildName(61));
        page.reset();
        await page.click('[role="dialog"]', 'Invite 1 node');

        // past the delay of a debounced refresh
        await new Promise((resolve) => {
            setTimeout(resolve, 1_200);
        });
        await page.settle();

        const reads = page.client.requests
            .filter((request) => request.method === 'GET' && /\/project-nodes\?/.test(request.url))
            .map((request) => decodeURIComponent(request.url));

        // all, and the approved ones
        expect(reads.filter((url) => /page\[limit\]=1(&|$)/.test(url))).toHaveLength(2);
        expect(reads.filter((url) => /page\[limit\]=10(&|$)/.test(url))).toHaveLength(1);
    });

    it('should keep a refused node selected and name the reason', async () => {
        const page = await mountPage();

        page.refused.add('n61');

        await page.click('div', 'Add nodes');
        await page.select(buildName(61));
        await page.select(buildName(62));
        await page.click('[role="dialog"]', 'Invite 2 nodes');

        expect(page.getDialog()!.textContent).toContain(`${buildName(61)}: Refused by the server`);
        expect(page.getDialog()!.textContent).toContain('1 selected');
        expect(page.findButton('[role="dialog"]', 'Invite 1 node')).toBeDefined();
        expect(page.getCandidates()).not.toContain(buildName(62));
    });

    it('should report a refusal after the dialog was closed', async () => {
        const page = await mountPage();

        page.refused.add('n61');

        await page.click('div', 'Add nodes');
        await page.select(buildName(61));

        const release = page.hold();

        await page.click('[role="dialog"]', 'Invite 1 node');
        await page.click('[role="dialog"]', 'Close');
        expect(page.getDialog()).toBeNull();

        release();
        await page.settle();

        expect(page.wrapper.text()).toContain('Not every node was added');
        expect(page.wrapper.text()).toContain(`${buildName(61)}: Refused by the server`);

        await page.click('div', 'Add nodes');

        expect(page.wrapper.text()).not.toContain('Not every node was added');
        expect(page.getDialog()!.textContent).toContain(`${buildName(61)}: Refused by the server`);
        expect(page.getDialog()!.textContent).toContain('1 selected');
    });

    it('should go on adding on another tab, without offering a waiting node again', async () => {
        const page = await mountPage();

        page.refused.add('n62');

        await page.click('div', 'Add nodes');
        await page.select(buildName(61));
        await page.select(buildName(62));

        const release = page.hold();

        await page.click('[role="dialog"]', 'Invite 2 nodes');
        await page.click('[role="dialog"]', 'Close');
        await page.router.replace('/projects/p1');
        await page.settle();
        await page.router.replace('/projects/p1/nodes');
        await page.settle();
        await page.click('div', 'Add nodes');

        const text = () => page.getDialog()!.textContent;

        expect(text()).toContain('2 selected');
        expect(text()).toContain('Adding 2 nodes …');

        await page.select(buildName(63));
        expect(text()).toContain('2 selected');

        await page.click('[role="dialog"]', 'Close');
        await page.router.replace('/projects/p1');
        await page.settle();
        release();
        await page.settle();

        expect(page.assignedIds().slice(60)).toEqual(['n61']);
        expect(page.getLinks('Project')).toContain('Nodes 61');
        expect(page.toasts.entries.value).toHaveLength(0);

        await page.router.replace('/projects/p1/nodes');
        await page.settle();

        expect(page.wrapper.text()).toContain(`${buildName(62)}: Refused by the server`);
    });

    it('should show a node on the overview that was added after the tab was left', async () => {
        const page = await mountPage({ assigned: 0 });

        await page.click('div', 'Add nodes');
        await page.select(buildName(1));

        const release = page.hold();

        await page.click('[role="dialog"]', 'Invite 1 node');
        await page.click('[role="dialog"]', 'Close');
        await page.router.replace('/projects/p1');
        await page.settle();
        expect(page.wrapper.text()).not.toContain(buildName(1));

        release();

        // no event tells: without realtime there is none
        await vi.waitFor(() => {
            expect(page.wrapper.text()).toContain(buildName(1));
        }, { timeout: 3_000 });
        expect(page.getLinks('Project')).toContain('Nodes 1');
    });

    it('should report a refusal as a toast once the project was left', async () => {
        const page = await mountPage();

        page.refused.add('n61');

        await page.click('div', 'Add nodes');
        await page.select(buildName(61));

        const release = page.hold();

        await page.click('[role="dialog"]', 'Invite 1 node');
        await page.router.replace('/projects');
        await page.settle();
        release();
        await page.settle();

        expect(page.toasts.entries.value).toHaveLength(1);
        expect(JSON.stringify(page.toasts.entries.value[0])).toContain(`${buildName(61)}: Refused by the server`);
    });

    it('should discard a selection left behind with the dialog', async () => {
        const page = await mountPage();

        await page.click('div', 'Add nodes');
        await page.select(buildName(61));
        await page.router.replace('/projects/p1');
        await page.settle();
        await page.router.replace('/projects/p1/nodes');
        await page.settle();
        await page.click('div', 'Add nodes');

        expect(page.getDialog()!.textContent).toContain('0 selected');
    });

    it('should offer a retry after a failed first load', async () => {
        const page = await mountPage();

        page.failure.status = 500;
        await page.click('div', 'Add nodes');

        expect(page.getDialog()!.textContent).toContain('The nodes could not be loaded.');

        page.failure.status = undefined;
        await page.click('[role="dialog"]', 'Try again');

        expect(page.getCandidates()).toHaveLength(10);
        expect(page.getDialog()!.textContent).not.toContain('could not be loaded');
    });

    it('should say that the list may be outdated after a failed refresh', async () => {
        const page = await mountPage();

        page.refused.add('n61');
        await page.click('div', 'Add nodes');
        await page.select(buildName(61));
        page.failure.status = 500;
        await page.click('[role="dialog"]', 'Invite 1 node');

        expect(page.getDialog()!.textContent).toContain('the list may be outdated');
        expect(page.getCandidates()).toHaveLength(10);
    });

    it('should not offer a retry without the permission to read nodes', async () => {
        const page = await mountPage();

        page.failure.status = 403;
        await page.click('div', 'Add nodes');

        expect(page.getDialog()!.textContent).toContain('The nodes are not available.');
        expect(page.findButton('[role="dialog"]', 'Try again')).toBeUndefined();
    });

    it('should order nodes of the same status', async () => {
        const page = await mountPage();

        await page.wrapper.findAll('thead th').find((el) => el.text().includes('Status'))!.trigger('click');
        await page.settle();

        expect(page.client.requests.map((request) => decodeURIComponent(request.url)))
            .toContainEqual(expect.stringContaining('sort=approvalStatus,createdAt'));
    });

    it('should remove a node after a confirmation', async () => {
        const page = await mountPage();

        await page.wrapper.find('tbody button').trigger('click');
        await page.settle();

        expect(document.body.querySelector('[role="alertdialog"]')!.textContent)
            .toContain(`Remove ${buildName(0)} from the project?`);
        expect(page.assignedIds()).toHaveLength(60);

        await page.click('[role="alertdialog"]', 'Remove');

        expect(page.assignedIds()).toHaveLength(59);
        expect(page.getLinks('Project')).toContain('Nodes 59');
        expect(page.wrapper.find('tbody').text()).not.toContain(buildName(0));
    });

    it('should say why a node was not removed', async () => {
        const page = await mountPage();

        page.refused.add('pn-n0');

        await page.wrapper.find('tbody button').trigger('click');
        await page.settle();
        await page.click('[role="alertdialog"]', 'Remove');

        expect(page.wrapper.text()).toContain(`${buildName(0)} was not removed`);
        expect(page.wrapper.text()).toContain('You are not permitted');
        expect(page.getLinks('Project')).toContain('Nodes 60');
    });

    it.each([
        ['without the permission', { permissions: [PermissionName.PROJECT_APPROVE] }],
        ['of another realm', { realmId: 'r2' }],
    ])('should only show the nodes to a user %s', async (_name, options) => {
        const page = await mountPage(options);

        expect(page.wrapper.findAll('tbody tr').length).toBeGreaterThan(0);
        expect(page.getLinks('Project')).toContain('Nodes 60');
        expect(page.findButton('div', 'Add nodes')).toBeUndefined();
        expect(page.wrapper.find('tbody button').exists()).toBe(false);

        const overview = await mountPage({ ...options, path: '/projects/p1' });

        expect(overview.wrapper.find('section a[href="/projects/p1/nodes"]').text()).toBe('Nodes →');
    });
});

describe('the frame of a project', () => {
    const countAnalyses = (requests: FakeRequest[]) => requests
        .filter((request) => /\/analyses\?/.test(request.url) && isCount(request)).length;

    it('should count the analyses by state on the overview only', async () => {
        const page = await mountPage();

        expect(countAnalyses(page.client.requests)).toBe(1);

        page.reset();
        await page.router.replace('/projects/p1');
        await page.settle();

        expect(countAnalyses(page.client.requests)).toBe(4);

        const overview = await mountPage({ path: '/projects/p1' });

        expect(countAnalyses(overview.client.requests)).toBe(4);
    });

    it('should report a save of the user, not the change of somebody else', async () => {
        const page = await mountPage({ path: '/projects/p1/settings' });

        page.emit(DomainType.PROJECT, EntityDefaultEventName.UPDATED, { ...PROJECT, description: 'from elsewhere' }, true);
        await page.settle();

        expect(page.wrapper.find('h1 ~ p, p').text()).toBe('from elsewhere');

        expect(page.toasts.entries.value).toHaveLength(0);

        await page.wrapper.findAll('button').find((el) => /update/i.test(el.text()))!.trigger('click');

        await vi.waitFor(() => {
            expect(page.toasts.entries.value).toHaveLength(1);
        });
    });
});
