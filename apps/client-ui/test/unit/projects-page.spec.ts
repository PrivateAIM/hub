/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

// @vitest-environment happy-dom

import { EntityDefaultEventName } from '@authup/core-kit';
import { provideEntityCollectionViewStore } from '@authup/client-web-components';
import { injectStore } from '@authup/client-web-kit';
import type { FakeHandler } from '@privateaim/core-http-kit/testing';
import { createFakeClient, fakeResponse } from '@privateaim/core-http-kit/testing';
import { DomainType } from '@privateaim/core-kit';
import { PermissionName } from '@privateaim/kit';
import { enableAutoUnmount } from '@vue/test-utils';
import { VCFilterSearch, VCFilterSelect } from '@vuecs/filters';
import { createRouteFilterStore } from '@vuecs/filters/router';
import {
    afterEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import { defineComponent, h } from 'vue';
import { useRouter } from 'vue-router';
import ProjectsPage from '../../pages/projects/index/index.vue';
import { mountProjectPage } from '../utils/project-pages';

type Status = 'approved' | 'rejected' | null;

type Row = {
    id: string,
    name: string,
    displayName: null,
    realmId: string,
    nodes: number,
    analyses: number,
    createdAt: string,
    updatedAt: string,
    decisions: Status[],
};

const createRow = (name: string, decisions: Status[], realmId = 'r1') : Row => ({
    id: name,
    name,
    displayName: null,
    realmId,
    nodes: decisions.length,
    analyses: 0,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
    decisions,
});

const isCount = (url: string) => /page\[limit\]=1(&|$)/.test(url);

/** The projects a request asks for, as the server would decide it. */
function select(rows: Row[], url: string) {
    const [, realm] = url.match(/eq\(realmId,'(\w+)'\)/) ?? [];
    const conditions = url.matchAll(/(not\()?eq\(projectNodes\.approvalStatus,'?(\w+)'?\)/g).toArray();

    return rows.filter((row) => row.realmId === realm &&
        conditions.every(([, negation, status]) => row.decisions.some((el) => String(el) === status) !== !!negation));
}

async function mountSuite(options: {
    path?: string, 
    count?: FakeHandler, 
    rows?: Row[] 
} = {}) {
    const rows = options.rows ?? [
        createRow('empty', []),
        createRow('approved', ['approved', 'approved']),
        createRow('rejected', ['rejected', null]),
        createRow('pending', ['approved', null]),
        createRow('open', [null]),
        createRow('foreign', ['approved'], 'r2'),
    ];

    const client = createFakeClient({
        handlers: {
            'GET /projects': (request) => {
                const url = decodeURIComponent(request.url);

                if (isCount(url) && options.count) {
                    return options.count(request);
                }

                const data = select(rows, url);

                return { data, meta: { total: data.length } };
            },
            'DELETE /projects/:id': ({ params }) => {
                const [row] = rows.splice(rows.findIndex((el) => el.id === params.id), 1);

                return { data: row!, meta: {} };
            },
            'GET /project-nodes': () => ({ data: [], meta: { total: 0 } }),
        },
    });

    let store : ReturnType<typeof injectStore> | undefined;

    const page = await mountProjectPage({
        client,
        path: options.path ?? '/projects',
        permissions: [PermissionName.PROJECT_UPDATE, PermissionName.PROJECT_DELETE],
        pages: [{
            path: '/projects',
            component: defineComponent(() => {
                store = injectStore();
                // as the plugin of the app: the filters live in the URL
                provideEntityCollectionViewStore(createRouteFilterStore(useRouter()));

                return () => h(ProjectsPage);
            }),
        }],
        routes: [],
    });

    const getCards = () => page.wrapper.findAll('button.vc-stat-card');

    return {
        ...page,
        client,
        rows,
        // the search has a select of its own
        getSelect: () => page.wrapper.findAllComponents(VCFilterSelect).find((el) => el.props('label') === 'Status')!,
        clickCard: async (label: string) => {
            await getCards().find((card) => card.text().startsWith(label))!.trigger('click');
            await page.settle();
        },
        getPressed: () => getCards().filter((card) => card.attributes('aria-pressed') === 'true').map((card) => card.text()),
        getStatsCards: () => getCards().map((card) => card.text()),
        getNames: () => page.wrapper.findAll('tbody a.min-w-0').map((link) => link.attributes('href')!.replace('/projects/', '')),
        getLists: () => client.requests.map(({ method, url }) => `${method} ${decodeURIComponent(url)}`)
            .filter((el) => /^GET \S*projects(\?|$)/i.test(el) && !isCount(el)),
        getCounts: () => client.requests.map(({ url }) => decodeURIComponent(url)).filter((url) => isCount(url)),
        switchRealm: async (id: string) => {
            store!.realm = { id, name: id };
            await page.settle();
        },
    };
}

enableAutoUnmount(afterEach);

describe('the projects of a realm', () => {
    afterEach(() => {
        vi.useRealTimers();
    });

    it('should count the projects by the decisions of their nodes', async () => {
        const { getPressed, getStatsCards } = await mountSuite();

        expect(getStatsCards()).toEqual(['Total5', 'Approved1', 'Rejected1', 'Pending2']);
        expect(getPressed()).toEqual(['Total5']);
    });

    it('should filter the list by a card, in the URL, and clear it by the total', async () => {
        const {
            clickCard,
            getCounts,
            getNames,
            getPressed,
            getSelect,
            getStatsCards,
            router,
        } = await mountSuite();

        const requests = getCounts().length;

        await clickCard('Pending');

        expect(getNames()).toEqual(['pending', 'open']);
        expect(getPressed()).toEqual(['Pending2']);
        expect(getSelect().props('modelValue')).toBe('pending');
        expect(router.currentRoute.value.query.status).toBe('pending');

        await clickCard('Rejected');

        expect(getNames()).toEqual(['rejected']);

        await clickCard('Total');

        expect(getNames()).toHaveLength(5);
        expect(getPressed()).toEqual(['Total5']);

        // the numbers follow no filter
        expect(getStatsCards()).toEqual(['Total5', 'Approved1', 'Rejected1', 'Pending2']);
        expect(getCounts()).toHaveLength(requests);
    });

    it('should list every project again by a second click on the pressed card', async () => {
        const {
            clickCard,
            getLists,
            getNames,
            getPressed,
            router,
        } = await mountSuite();

        await clickCard('Pending');
        await clickCard('Pending');

        expect(getNames()).toHaveLength(5);
        expect(getPressed()).toEqual(['Total5']);
        expect(router.currentRoute.value.query.status).toBeUndefined();
        expect(getLists()).toHaveLength(3);

        await clickCard('Total');

        expect(getPressed()).toEqual(['Total5']);
        expect(getLists()).toHaveLength(3);
    });

    it('should filter by the select, and keep the numbers during a search', async () => {
        const {
            getNames,
            getPressed,
            getSelect,
            getStatsCards,
            settle,
            wrapper,
        } = await mountSuite();
        const select = getSelect();

        expect(select.props('options').map((option: { label: string }) => option.label)).toEqual(['Approved', 'Rejected', 'Pending']);

        select.vm.$emit('update:modelValue', 'approved');
        await settle();

        expect(getNames()).toEqual(['approved']);
        expect(getPressed()).toEqual(['Approved1']);

        wrapper.findComponent(VCFilterSearch).vm.$emit('update:modelValue', 'x');
        await settle();

        expect(getStatsCards()).toEqual(['Total5', 'Approved1', 'Rejected1', 'Pending2']);
    });

    it('should count again after a delete on the page', async () => {
        const {
            getStatsCards,
            rows,
            settle,
            wrapper,
        } = await mountSuite();

        await wrapper.findAll('tbody tr')[rows.findIndex((row) => row.id === 'approved')]!.findAll('button').at(-1)!.trigger('click');
        await settle();

        const confirm = [...document.querySelectorAll<HTMLButtonElement>('[role="alertdialog"] button')].at(-1);

        confirm?.click();
        await settle();

        expect(getStatsCards()).toEqual(['Total4', 'Approved0', 'Rejected1', 'Pending2']);
    });

    it('should count the projects of the new realm after a switch', async () => {
        const { getStatsCards, switchRealm } = await mountSuite();

        await switchRealm('r2');

        expect(getStatsCards()).toEqual(['Total1', 'Approved1', 'Rejected0', 'Pending0']);
    });

    it('should count again when a node decides or somebody adds a project', async () => {
        const {
            emit,
            getStatsCards,
            rows,
            settle,
        } = await mountSuite();

        vi.useFakeTimers();
        rows[4]!.decisions = ['approved'];
        emit(DomainType.PROJECT_NODE, EntityDefaultEventName.UPDATED, { id: 'n1', projectRealmId: 'r1' });
        await vi.advanceTimersByTimeAsync(6_000);

        rows.push(createRow('new', []));
        emit(DomainType.PROJECT, EntityDefaultEventName.CREATED, rows.at(-1)!);
        await vi.advanceTimersByTimeAsync(6_000);
        vi.useRealTimers();
        await settle();

        expect(getStatsCards()).toEqual(['Total6', 'Approved2', 'Rejected1', 'Pending1']);
    });

    it('should read a filtered list again when a node decides, on its page', async () => {
        const {
            emit,
            getLists,
            getNames,
            getStatsCards,
            rows,
            settle,
        } = await mountSuite({ path: '/projects?status=pending&page=1' });

        expect(getNames()).toEqual(['pending', 'open']);

        const before = getLists().length;

        vi.useFakeTimers();
        rows[3]!.decisions = ['approved', 'approved'];
        rows[1]!.decisions = ['approved', null];
        emit(DomainType.PROJECT_NODE, EntityDefaultEventName.UPDATED, { id: 'n1', projectRealmId: 'r1' });
        emit(DomainType.PROJECT_NODE, EntityDefaultEventName.UPDATED, { id: 'n2', projectRealmId: 'r1' });
        await vi.advanceTimersByTimeAsync(20_000);
        vi.useRealTimers();
        await settle();

        expect(getNames()).toEqual(['approved', 'open']);
        expect(getStatsCards()).toEqual(['Total5', 'Approved1', 'Rejected1', 'Pending2']);
        expect(getLists()).toHaveLength(before + 1);
        expect(getLists().at(-1)!.replace(/^GET /, '')).toBe(getLists()[before - 1]!.replace(/^GET /, ''));
    });

    it('should delete the project that was asked about when its row moves meanwhile', async () => {
        const {
            client,
            emit,
            getNames,
            rows,
            settle,
            wrapper,
        } = await mountSuite({ path: '/projects?status=pending' });

        expect(getNames()).toEqual(['pending', 'open']);

        await wrapper.findAll('tbody tr')[1]!.findAll('button').at(-1)!.trigger('click');
        await settle();

        vi.useFakeTimers();
        rows[3]!.decisions = ['approved'];
        emit(DomainType.PROJECT_NODE, EntityDefaultEventName.UPDATED, { id: 'n1', projectRealmId: 'r1' });
        await vi.advanceTimersByTimeAsync(6_000);
        vi.useRealTimers();
        await settle();

        expect(getNames()).toEqual(['open']);

        const confirm = [...document.querySelectorAll<HTMLButtonElement>('[role="alertdialog"] button')].at(-1);

        expect(confirm).toBeDefined();
        confirm!.click();
        await settle();

        expect(client.requests.filter(({ method }) => method.toUpperCase() === 'DELETE').map(({ url }) => url.split('/').at(-1))).toEqual(['open']);
    });

    it('should read the second page of a filtered list again, not the first', async () => {
        const {
            emit,
            getLists,
            settle,
        } = await mountSuite({
            path: '/projects?status=pending&page=2',
            rows: Array.from({ length: 30 }, (_el, index) => createRow(`p${index}`, [null])),
        });

        vi.useFakeTimers();
        emit(DomainType.PROJECT_NODE, EntityDefaultEventName.UPDATED, { id: 'n1', projectRealmId: 'r1' });
        await vi.advanceTimersByTimeAsync(6_000);
        vi.useRealTimers();
        await settle();

        expect(getLists()).toHaveLength(2);
        expect(getLists()[1]).toMatch(/page\[offset\]=[1-9]/);
        expect(getLists()[1]).toBe(getLists()[0]);
    });

    it('should leave an unfiltered list, and one after a delete, as it is', async () => {
        const {
            clickCard,
            emit,
            getLists,
            settle,
        } = await mountSuite();
        const receive = async (type: 'project' | 'projectNode', event: EntityDefaultEventName, data: { id: string, [key: string]: unknown }) => {
            vi.useFakeTimers();
            emit(type, event, data);
            await vi.advanceTimersByTimeAsync(6_000);
            vi.useRealTimers();
            await settle();
        };

        await receive(DomainType.PROJECT_NODE, EntityDefaultEventName.UPDATED, { id: 'n1', projectRealmId: 'r1' });

        expect(getLists()).toHaveLength(1);

        await clickCard('Pending');

        expect(getLists()).toHaveLength(2);

        await receive(DomainType.PROJECT, EntityDefaultEventName.DELETED, { id: 'pending', realmId: 'r1' });

        expect(getLists()).toHaveLength(2);
    });

    it('should not add a new project to a list filtered by a state', async () => {
        const {
            emit, 
            getNames, 
            settle, 
        } = await mountSuite({ path: '/projects?status=pending' });

        emit(DomainType.PROJECT, EntityDefaultEventName.CREATED, createRow('new', []));
        await settle();

        expect(getNames()).toEqual(['pending', 'open']);
    });

    it('should show a dash and tell a failure once', async () => {
        const { getStatsCards, toasts } = await mountSuite({ count: () => fakeResponse(500) });

        expect(getStatsCards()).toEqual(['Total–', 'Approved–', 'Rejected–', 'Pending–']);
        expect(toasts.entries.value).toHaveLength(1);
    });
});
