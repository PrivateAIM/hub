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
import { createFakeClient, fakeResponse } from '@privateaim/core-http-kit/testing';
import type { FakeHandler } from '@privateaim/core-http-kit/testing';
import { DomainType } from '@privateaim/core-kit';
import { PermissionName } from '@privateaim/kit';
import { enableAutoUnmount } from '@vue/test-utils';
import { VCFilterSelect } from '@vuecs/filters';
import { createRouteFilterStore } from '@vuecs/filters/router';
import { VCFormSelect } from '@vuecs/forms';
import {
    afterEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import { defineComponent, h } from 'vue';
import { useRouter } from 'vue-router';
import ProjectNodeCommentDialog from '../../components/entities/project-node/ProjectNodeCommentDialog.vue';
import IncomingPage from '../../pages/projects/index/in.vue';
import { mountProjectPage } from '../utils/project-pages';

type Row = {
    id: string,
    nodeId: string,
    projectId: string,
    nodeRealmId: string,
    projectRealmId: string,
    createdAt: string,
    updatedAt: string,
    approvalStatus: 'approved' | 'rejected' | null,
};

const createRow = (id: string, nodeRealmId: string, approvalStatus: Row['approvalStatus']) : Row => ({
    id,
    nodeId: `node-${id}`,
    projectId: `project-${id}`,
    nodeRealmId,
    projectRealmId: nodeRealmId === 'r1' ? 'r2' : 'r1',
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
    approvalStatus,
});

const isCount = (url: string) => /page\[limit\]=1(&|$)/.test(decodeURIComponent(url));

/** The realm and the status a request asks for, as the server would read them. */
function select(rows: Row[], input: string) {
    const url = decodeURIComponent(input);
    const [, realm] = url.match(/eq\(nodeRealmId,'(\w+)'\)/) ?? [];
    const [, status] = url.match(/eq\(approvalStatus,'?(\w+)'?\)/) ?? [];

    return rows.filter((row) => (!realm || row.nodeRealmId === realm) &&
        (!status || String(row.approvalStatus) === status));
}

async function mountSuite(options: {
    count?: FakeHandler, 
    path?: string, 
    rows?: Row[] 
} = {}) {
    const rows = options.rows ?? [
        createRow('n1', 'r1', null),
        createRow('n2', 'r1', null),
        createRow('n3', 'r1', 'approved'),
        createRow('n4', 'r1', 'approved'),
        createRow('n5', 'r1', 'approved'),
        createRow('n6', 'r1', 'rejected'),
        createRow('n7', 'r2', null),
        createRow('n8', 'r2', 'approved'),
    ];

    const list : FakeHandler = (request) => {
        if (isCount(request.url) && options.count) {
            return options.count(request);
        }

        const data = select(rows, request.url);

        return { data, meta: { total: data.length } };
    };

    const client = createFakeClient({
        handlers: {
            'GET /project-nodes': list,
            'POST /project-nodes/:id': ({ body, params }) => {
                const row = rows.find((el) => el.id === params.id)!;

                Object.assign(row, body);

                return { data: row, meta: {} };
            },
        },
    });

    let store : ReturnType<typeof injectStore> | undefined;

    const page = await mountProjectPage({
        client,
        path: options.path ?? '/projects/in',
        permissions: [PermissionName.PROJECT_APPROVE],
        pages: [{
            path: '/projects/in',
            component: defineComponent(() => {
                store = injectStore();
                // as the plugin of the app: the filters live in the URL
                provideEntityCollectionViewStore(createRouteFilterStore(useRouter()));

                return () => h(IncomingPage);
            }),
        }],
        routes: [],
    });

    return {
        ...page,
        rows,
        switchRealm: async (id: string) => {
            store!.realm = { id, name: id };
            await page.settle();
        },
        clickCard: async (label: string) => {
            await page.wrapper.findAll('button.vc-stat-card').find((card) => card.text().startsWith(label))!.trigger('click');
            await page.settle();
        },
        getPressed: () => page.wrapper.findAll('button.vc-stat-card[aria-pressed="true"]').map((card) => card.text()),
        getLists: () => client.requests.filter(({ method, url }) => method.toUpperCase() === 'GET' && !isCount(url)).map(({ url }) => decodeURIComponent(url)),
        getStatsCards: () => page.wrapper.findAll('.vc-stat-card').map((card) => card.text().replace(/\s+/g, ' ')),
        getURLs: () => client.requests.map(({ url }) => decodeURIComponent(url)).filter((url) => url.includes('project-nodes')),
    };
}

enableAutoUnmount(afterEach);

describe('the incoming projects', () => {
    afterEach(() => {
        vi.useRealTimers();
    });

    it('should count the requests to the nodes of the realm by decision', async () => {
        const { getStatsCards, getURLs } = await mountSuite();

        expect(getStatsCards()).toEqual(['Total6', 'Approved3', 'Rejected1', 'Pending2']);
        // the same rows as the list
        expect(getURLs()).toHaveLength(5);
        expect(getURLs().every((url) => url.includes("eq(nodeRealmId,'r1')"))).toBe(true);
    });

    it('should filter the list by a card, as the select does', async () => {
        const {
            clickCard,
            getLists,
            getPressed,
            router,
            wrapper,
        } = await mountSuite();
        const getState = () => ({
            pressed: getPressed(),
            rows: wrapper.findAll('tbody tr').length,
            select: wrapper.findComponent(VCFilterSelect).props('modelValue'),
            url: router.currentRoute.value.query.status,
        });

        expect(getState()).toEqual({
            pressed: ['Pending2'],
            rows: 2,
            select: 'pending',
            url: undefined,
        });

        await clickCard('Approved');

        expect(getState()).toEqual({
            pressed: ['Approved3'],
            rows: 3,
            select: 'approved',
            url: 'approved',
        });

        await clickCard('Total');

        expect(getState()).toEqual({
            pressed: ['Total6'],
            rows: 6,
            select: '',
            url: 'any',
        });

        await clickCard('Rejected');
        expect(getState().rows).toBe(1);

        // the pressed one lists every request again
        await clickCard('Rejected');
        expect(getState()).toMatchObject({ pressed: ['Total6'], rows: 6 });

        await clickCard('Pending');
        expect(getState()).toMatchObject({
            pressed: ['Pending2'], 
            rows: 2, 
            url: undefined, 
        });

        // one request each
        expect(getLists()).toHaveLength(6);
    });

    it('should go back to the first page by a card', async () => {
        const {
            clickCard, 
            getLists, 
            router, 
        } = await mountSuite({
            path: '/projects/in?status=any&page=2',
            rows: Array.from({ length: 150 }, (_el, index) => createRow(`n${index}`, 'r1', 'approved')),
        });

        await clickCard('Approved');

        expect(router.currentRoute.value.query.page).toBeUndefined();
        expect(getLists()).toHaveLength(2);
        expect(getLists()[0]).toMatch(/page\[offset\]=[1-9]/);
        expect(getLists()[1]).not.toMatch(/page\[offset\]=[1-9]/);
    });

    it('should read the filtered list again when somebody else decides', async () => {
        const {
            emit,
            getLists,
            getStatsCards,
            rows,
            settle,
            wrapper,
        } = await mountSuite();

        vi.useFakeTimers();
        rows[0]!.approvalStatus = 'rejected';
        emit(DomainType.PROJECT_NODE, EntityDefaultEventName.UPDATED, rows[0]!);
        await vi.advanceTimersByTimeAsync(6_000);
        vi.useRealTimers();
        await settle();

        expect(getStatsCards()).toEqual(['Total6', 'Approved3', 'Rejected2', 'Pending1']);
        expect(wrapper.findAll('tbody tr')).toHaveLength(1);
        expect(getLists()).toHaveLength(2);
    });

    it('should keep an open comment while a live event shifts the rows', async () => {
        const {
            client,
            emit,
            getLists,
            getPressed,
            getStatsCards,
            rows,
            settle,
            wrapper,
        } = await mountSuite();
        const getDialog = () => document.querySelector('[role="dialog"]');
        const getComment = () => getDialog()!.querySelector('textarea')!;
        const receive = async () => {
            vi.useFakeTimers();
            await vi.advanceTimersByTimeAsync(6_000);
            vi.useRealTimers();
            await settle();
        };

        // of the second row
        await wrapper.findAll('tbody tr')[1]!.find('button[aria-label="Comment"]').trigger('click');
        await settle();

        getComment().value = 'not yet';
        getComment().dispatchEvent(new Event('input', { bubbles: true }));
        await settle();

        // the first row leaves, and the one of the dialog changes
        vi.useFakeTimers();
        rows[0]!.approvalStatus = 'rejected';
        emit(DomainType.PROJECT_NODE, EntityDefaultEventName.UPDATED, rows[0]!);

        const changed = { ...rows[1]!, updatedAt: '2026-12-02T00:00:00.000Z' };

        emit(DomainType.PROJECT_NODE, EntityDefaultEventName.UPDATED, changed);
        emit(DomainType.PROJECT_NODE, EntityDefaultEventName.UPDATED, changed, true);
        await vi.advanceTimersByTimeAsync(6_000);
        vi.useRealTimers();
        await settle();

        expect(wrapper.findAll('tbody tr')).toHaveLength(1);
        expect(getLists()).toHaveLength(2);
        expect(getDialog()).not.toBeNull();
        expect(getComment().value).toBe('not yet');

        wrapper.getComponent(ProjectNodeCommentDialog).getComponent(VCFormSelect).vm.$emit('update:modelValue', 'approved');
        await settle();
        [...getDialog()!.querySelectorAll<HTMLButtonElement>('.modal-body button')].at(-1)!.click();
        await settle();

        const posts = client.requests.filter(({ method }) => method.toUpperCase() === 'POST');

        expect(posts).toHaveLength(1);
        expect(posts[0]!.url).toMatch(/project-nodes\/n2$/);
        expect(posts[0]!.body).toMatchObject({ comment: 'not yet', approvalStatus: 'approved' });
        expect(getDialog()).toBeNull();
        expect(getStatsCards()).toEqual(['Total6', 'Approved4', 'Rejected2', 'Pending0']);
        expect(getPressed()).toEqual(['Pending0']);
        expect(wrapper.find('tbody button[aria-label="Comment"]').exists()).toBe(false);
        expect(getLists()).toHaveLength(3);

        // nothing waits any more
        await receive();
        expect(getLists()).toHaveLength(3);
    });

    it.each(['before', 'after'])('should read once for the own decision, with its event %s the answer', async (order) => {
        const {
            client,
            emit,
            getLists,
            getURLs,
            rows,
            settle,
            wrapper,
        } = await mountSuite();
        const receive = () => emit(DomainType.PROJECT_NODE, EntityDefaultEventName.UPDATED, { ...rows[0]!, approvalStatus: 'approved' });
        const approve = wrapper.findAll('tbody button').find((el) => el.text().includes('approve'))!;

        client.requests.length = 0;
        vi.useFakeTimers();

        const clicked = approve.trigger('click');

        if (order === 'before') {
            receive();
        }

        await clicked;
        await vi.advanceTimersByTimeAsync(100);

        if (order === 'after') {
            receive();
        }

        await vi.advanceTimersByTimeAsync(6_000);
        vi.useRealTimers();
        await settle();

        expect(getLists()).toHaveLength(1);
        // the decision, the list and the four boxes
        expect(getURLs()).toHaveLength(6);
    });

    it('should not follow the status filter', async () => {
        const {
            getStatsCards, 
            settle, 
            wrapper, 
        } = await mountSuite();

        wrapper.findComponent(VCFilterSelect).vm.$emit('update:modelValue', 'rejected');
        await settle();

        expect(wrapper.findAll('tbody tr')).toHaveLength(1);
        expect(getStatsCards()).toEqual(['Total6', 'Approved3', 'Rejected1', 'Pending2']);
    });

    it('should count again after a decision', async () => {
        const {
            getStatsCards, 
            settle, 
            wrapper, 
        } = await mountSuite();
        const approve = wrapper.findAll('tbody button').find((el) => el.text().includes('approve'))!;

        await approve.trigger('click');
        await settle();

        expect(getStatsCards()).toEqual(['Total6', 'Approved4', 'Rejected1', 'Pending1']);
        expect(wrapper.findAll('tbody tr')).toHaveLength(1);
    });

    it('should count the requests of the new realm after a switch, and drop a late answer', async () => {
        const late : (() => void)[] = [];
        const {
            getStatsCards, 
            settle, 
            switchRealm, 
        } = await mountSuite({
            count: ({ url }) => {
                const isOld = decodeURIComponent(url).includes("'r1'");
                const answer = { data: [], meta: { total: isOld ? 9 : 2 } };

                return isOld ? new Promise((resolve) => {
                    late.push(() => resolve(answer));
                }) : answer;
            },
        });

        expect(getStatsCards()).toEqual(['Total–', 'Approved–', 'Rejected–', 'Pending–']);

        await switchRealm('r2');
        late.forEach((resolve) => resolve());
        await settle();

        expect(late).toHaveLength(4);
        expect(getStatsCards()).toEqual(['Total2', 'Approved2', 'Rejected2', 'Pending2']);
    });

    it('should count again when somebody else decides', async () => {
        const {
            emit, 
            getStatsCards, 
            rows, 
            settle, 
        } = await mountSuite();

        vi.useFakeTimers();
        rows[0]!.approvalStatus = 'rejected';
        emit(DomainType.PROJECT_NODE, EntityDefaultEventName.UPDATED, rows[0]!);
        await vi.advanceTimersByTimeAsync(6_000);
        vi.useRealTimers();
        await settle();

        expect(getStatsCards()).toEqual(['Total6', 'Approved3', 'Rejected2', 'Pending1']);
    });

    it('should show a dash and tell a lasting failure once', async () => {
        const {
            emit, 
            getStatsCards, 
            rows, 
            settle, 
            toasts, 
            wrapper, 
        } = await mountSuite({ count: () => fakeResponse(500) });

        expect(getStatsCards()).toEqual(['Total–', 'Approved–', 'Rejected–', 'Pending–']);
        expect(wrapper.findAll('tbody tr')).toHaveLength(2);
        expect(toasts.entries.value).toHaveLength(1);

        vi.useFakeTimers();
        emit(DomainType.PROJECT_NODE, EntityDefaultEventName.DELETED, rows[0]!);
        await vi.advanceTimersByTimeAsync(6_000);
        vi.useRealTimers();
        await settle();

        expect(toasts.entries.value).toHaveLength(1);
    });
});
