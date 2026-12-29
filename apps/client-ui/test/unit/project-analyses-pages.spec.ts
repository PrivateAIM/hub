/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

// @vitest-environment happy-dom

import { EntityDefaultEventName } from '@authup/core-kit';
import type { FakeRequest } from '@privateaim/core-http-kit/testing';
import { createFakeClient } from '@privateaim/core-http-kit/testing';
import { DomainType } from '@privateaim/core-kit';
import { PermissionName } from '@privateaim/kit';
import { enableAutoUnmount } from '@vue/test-utils';
import { VCFilterChoice, VCFilterSearch } from '@vuecs/filters';
import {
    afterEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import AnalysesFrame from '../../pages/projects/[id]/analyses.vue';
import IncomingPage from '../../pages/projects/[id]/analyses/in.vue';
import AnalysesPage from '../../pages/projects/[id]/analyses/index.vue';
import { mountProjectPage } from '../utils/project-pages';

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

const isCount = (request: FakeRequest) => /page\[limit\]=[01](&|$)/.test(decodeURIComponent(request.url));

/** The project frame with its analyses pages, as the router nests them. */
async function mountPage(path: string, permissions: string[], ownerRealmId = 'r1') {
    let analyses = [{ ...ANALYSIS, realmId: ownerRealmId }];
    let requests = [REQUEST];

    const answer = <T>(rows: T[]) => ({ data: rows, meta: { total: rows.length } });

    const client = createFakeClient({
        handlers: {
            'GET /projects/:id': () => ({ data: { ...PROJECT, realmId: ownerRealmId }, meta: {} }),
            // the realm of the user takes part
            'GET /project-nodes': () => answer([{
                ...DATES,
                id: 'pn1',
                projectId: PROJECT.id,
                nodeId: 'n1',
                nodeRealmId: 'r1',
                projectRealmId: ownerRealmId,
            }]),
            'GET /analysis-buckets': () => answer([]),
            'GET /analyses': () => answer(analyses),
            'GET /analysis-nodes': (request) => {
                const status = /eq\(approvalStatus,(?:'(\w+)'|null)\)/.exec(decodeURIComponent(request.url));

                return answer(status ? requests.filter((el) => el.approvalStatus === (status[1] ?? null)) : requests);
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

    const page = await mountProjectPage({
        client,
        path,
        permissions,
        routes: [{
            path: 'analyses',
            component: AnalysesFrame,
            children: [
                { path: '', component: AnalysesPage },
                { path: 'in', component: IncomingPage },
            ],
        }],
    });

    return {
        ...page,
        change: (values: Partial<typeof ANALYSIS>) => {
            analyses = analyses.map((el) => ({ ...el, ...values }));
        },
        /** The number of the first stats card. */
        getFirstCard: () => page.wrapper.find('.vc-stat-card-value').text(),
    };
}

describe('the analyses pages of a project', () => {
    enableAutoUnmount(afterEach);

    it('should show table, stats cards and badge without a deleted analysis', async () => {
        const page = await mountPage('/projects/p1/analyses', [
            PermissionName.ANALYSIS_DELETE,
            PermissionName.ANALYSIS_APPROVE,
        ]);

        expect(page.wrapper.findAll('tbody tr')).toHaveLength(1);
        expect(page.getLinks('Direction')).toEqual(['Outgoing', 'Incoming 1']);
        expect(page.wrapper.findAll('thead th').map((el) => el.text().replace(/\W/g, ''))).toEqual(['Name', 'Progress', 'Updated', '']);
        expect(page.wrapper.find('tbody [data-status]').text()).toBe('ready');
        expect(page.wrapper.find('tbody td:nth-child(2) > *').classes('max-w-[20.3125rem]')).toBe(true);

        // the requests are counted for the tab, never read for the list
        expect(page.client.requests.filter((request) => /analysis-nodes\?/.test(request.url) && !isCount(request))).toEqual([]);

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
        expect(page.getFirstCard()).toBe('0');
    });

    it.each(['approve', 'reject'])('should show table, stats cards and badge after the command "%s"', async (command) => {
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

        // decided, it waits no more
        expect(page.wrapper.find('tbody a[href="/analyses/a1"]').exists()).toBe(false);
        expect(page.wrapper.text()).toContain('No analysis waits for a decision');
        expect(page.getFirstCard()).toBe('0');
        expect(page.getLinks('Direction')).toEqual(['Incoming']);

        const status = command === 'approve' ? 'approved' : 'rejected';

        page.wrapper.findComponent(VCFilterChoice).vm.$emit('update:modelValue', status);
        await page.settle();

        expect(page.wrapper.find('tbody a[href="/analyses/a1"]').exists()).toBe(true);
        expect(page.wrapper.find('tbody').text()).toContain(command === 'approve' ? 'Approved' : 'Rejected');
    });

    it.each([
        {
            path: '/projects/p1/analyses',
            list: /\/analyses\?/,
            initial: 'Total',
            cards: [
                ['In progress', 'running', /executionStatus/],
                ['Finished', 'completed', /eq\(executionStatus,'executed'\)/],
                ['Failed', 'failed', /eq\(buildStatus,'failed'\)/],
            ] as const,
        },
        {
            path: '/projects/p1/analyses/in',
            list: /\/analysis-nodes\?/,
            initial: 'Pending',
            cards: [
                ['Approved', 'approved', /eq\(approvalStatus,'approved'\)/],
                ['Rejected', 'rejected', /eq\(approvalStatus,'rejected'\)/],
                ['Pending', 'pending', /eq\(approvalStatus,null\)/],
            ] as const,
        },
    ])('should filter the list on $path by a card, next to the other filters', async ({
        cards,
        initial,
        list,
        path,
    }) => {
        const page = await mountPage(path, [PermissionName.ANALYSIS_READ, PermissionName.ANALYSIS_APPROVE]);
        const getCards = () => page.wrapper.findAll<HTMLButtonElement>('button.vc-stat-card');
        const getPressed = () => getCards().filter((card) => card.attributes('aria-pressed') === 'true').map((card) => card.find('.vc-stat-card-label').text());
        const getReads = () => page.client.requests
            .filter((request) => request.method.toUpperCase() === 'GET' && list.test(request.url) && !isCount(request))
            .map((request) => decodeURIComponent(request.url));
        const click = async (label: string) => {
            page.reset();
            await getCards().find((card) => card.text().startsWith(label))!.trigger('click');
            await page.settle();

            expect(getReads()).toHaveLength(1);

            return getReads()[0]!;
        };
        const getChoice = () => page.wrapper.findComponent(VCFilterChoice).props('modelValue');

        expect(getPressed()).toEqual([initial]);
        // native buttons in the tab order
        expect(getCards().every((card) => card.element.tabIndex === 0 && card.element.type === 'button')).toBe(true);

        page.wrapper.findComponent(VCFilterSearch).vm.$emit('update:modelValue', 'alpha');
        await page.settle();

        for (const [label, value, condition] of cards) {
            const url = await click(label);

            expect(url).toMatch(condition);
            expect(url).toContain('alpha');
            expect(getPressed()).toEqual([label]);
            expect(getChoice()).toBe(value);
        }

        // the pressed one is the way back to any status
        const [label, , condition] = cards.at(-1)!;
        const url = await click(label);

        expect(url).not.toMatch(condition);
        expect(url).toContain('alpha');
        expect(getPressed()).toEqual(initial === 'Total' ? ['Total'] : []);
        expect(getChoice()).toBe('');
    });

    it('should follow the analyses of a project of another realm', async () => {
        const page = await mountPage('/projects/p1/analyses', [PermissionName.ANALYSIS_UPDATE], 'r2');

        expect(page.wrapper.find('tbody [data-status]').text()).toBe('ready');

        const changed = {
            ...ANALYSIS, 
            realmId: 'r2', 
            buildStatus: 'failed', 
        };

        page.change(changed);
        page.reset();
        page.emit(DomainType.ANALYSIS, EntityDefaultEventName.UPDATED, changed, false, 'r2');
        await page.settle();

        // the row at once, the numbers with the next refresh
        expect(page.wrapper.find('tbody [data-status]').text()).toBe('failed');

        await vi.waitFor(() => {
            expect(page.client.requests.some((request) => /analyses\?/.test(request.url) && isCount(request))).toBe(true);
        }, { timeout: 3_000 });
    });

    it('should link only the pages the user may open', async () => {
        const reader = await mountPage('/projects/p1/analyses', [PermissionName.ANALYSIS_READ]);

        expect(reader.getLinks('Project').join()).toContain('Analyses');
        expect(reader.getLinks('Direction')).toEqual(['Outgoing']);
        expect(reader.client.requests.filter((request) => /analysis-nodes\?/.test(request.url) &&
            /approvalStatus/.test(decodeURIComponent(request.url)))).toEqual([]);

        const approver = await mountPage('/projects/p1/analyses/in', [PermissionName.ANALYSIS_APPROVE]);

        expect(approver.wrapper.find('nav[aria-label="Project"] a[href="/projects/p1/analyses/in"]').exists()).toBe(true);
        expect(approver.getLinks('Direction')).toEqual(['Incoming 1']);

        const other = await mountPage('/projects/p1', [PermissionName.PROJECT_UPDATE]);

        expect(other.getLinks('Project').join()).not.toContain('Analyses');
    });

    it('should link the trail to the page the user may open', async () => {
        const findCrumb = (page: Awaited<ReturnType<typeof mountPage>>) => page.wrapper
            .findAll('nav[aria-label="Breadcrumb" i] a')
            .find((el) => el.text() === 'Analyses')
            ?.attributes('href');

        const reader = await mountPage('/projects/p1/analyses', [PermissionName.ANALYSIS_READ]);

        expect(findCrumb(reader)).toBe('/projects/p1/analyses');

        const approver = await mountPage('/projects/p1/analyses/in', [PermissionName.ANALYSIS_APPROVE]);

        expect(findCrumb(approver)).toBe('/projects/p1/analyses/in');
    });

    it.each([
        ['progress of an analysis', EntityDefaultEventName.UPDATED, [PermissionName.ANALYSIS_READ, PermissionName.ANALYSIS_APPROVE], 0],
        ['deleted analysis', EntityDefaultEventName.DELETED, [PermissionName.ANALYSIS_READ, PermissionName.ANALYSIS_APPROVE], 3],
        ['deleted analysis, for a user without requests', EntityDefaultEventName.DELETED, [PermissionName.ANALYSIS_READ], 0],
    ])('should count the requests again only when needed: %s', async (_name, event, permissions, expected) => {
        const page = await mountPage('/projects/p1/analyses', permissions);

        page.reset();
        page.emit(DomainType.ANALYSIS, event, ANALYSIS);

        await vi.waitFor(() => {
            expect(page.client.requests.some((request) => /\/analyses\?/.test(request.url) && isCount(request))).toBe(true);
        }, { timeout: 3_000 });
        await page.settle();

        expect(page.client.requests.filter((request) => /\/analysis-nodes\?/.test(request.url) &&
            /approvalStatus/.test(decodeURIComponent(request.url)))).toHaveLength(expected);
    });
});
