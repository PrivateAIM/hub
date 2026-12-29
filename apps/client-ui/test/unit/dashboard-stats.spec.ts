/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

// @vitest-environment happy-dom

import type { Analysis } from '@privateaim/core-kit';
import type { FakeHandler } from '@privateaim/core-http-kit/testing';
import { createFakeClient, fakeResponse } from '@privateaim/core-http-kit/testing';
import { mount } from '@vue/test-utils';
import vuecs from '@vuecs/core';
import {
    afterEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import {
    defineComponent,
    effectScope,
    nextTick,
    ref,
} from 'vue';
import DashboardAnalysisTable from '../../components/dashboard/DashboardAnalysisTable.vue';
import {
    buildWindowStart,
    resolveNodeHealth,
} from '../../components/dashboard/helpers';
import type { DashboardAnalysisView, DashboardWindow } from '../../components/dashboard/types';
import { createFailureReporter, useVisibleRefresh } from '../../composables/dashboard-read';
import { useDashboardStats } from '../../composables/dashboard-stats';

const NOW = new Date('2026-12-29T14:35:10.500Z');

const flush = async () => {
    for (let i = 0; i < 5; i++) {
        await new Promise((resolve) => {
            setTimeout(resolve, 0);
        });
    }
};

const isWindowed = (url: string) => url.includes('createdAt');
// a list asked for its total only
const isCount = (url: string) => /page\[limit\]=1(&|$)/.test(decodeURIComponent(url));

const PATHS = {
    analyses: 'GET /analyses/@stats',
    analysisNodes: 'GET /analysis-nodes/@stats',
    analysisNodeList: 'GET /analysis-nodes',
    list: 'GET /analyses',
    nodes: 'GET /nodes/@stats',
    projectNodes: 'GET /project-nodes/@stats',
    projectList: 'GET /projects',
};

function createSuite(handlers: Partial<Record<keyof typeof PATHS, FakeHandler>> = {}) {
    const respond = (current: Record<string, unknown>[], created: number) : FakeHandler => ({ url }) => (isWindowed(url) ?
        { data: [{ count: created }], meta: { total: created } } :
        { data: current, meta: { total: current.reduce((sum, row) => sum + Number(row.count), 0) } });

    const defaults : Record<keyof typeof PATHS, FakeHandler> = {
        analyses: respond([
            { executionStatus: 'executed', count: 5 },
            { executionStatus: 'failed', count: 1 },
            { buildStatus: 'starting', count: 2 },
            { buildStatus: null, count: 3 },
        ], 0),
        analysisNodes: respond([{ approvalStatus: 'approved', count: 7 }], 0),
        analysisNodeList: ({ url }) => ({ data: [{ id: 'an1' }], meta: { total: isWindowed(url) ? 6 : 7 } }),
        list: ({ url }) => {
            const count = isWindowed(url) ? 4 : 11;

            return { data: [{ id: 'a1' }], meta: { total: isCount(url) ? count : 1 } };
        },
        nodes: respond([{ online: true, count: 11 }, { online: false, count: 1 }], 0),
        projectNodes: respond([
            { approvalStatus: 'approved', count: 6 },
            { approvalStatus: null, count: 2 },
            { approvalStatus: 'rejected', count: 1 },
        ], 1),
        projectList: ({ url }) => ({ data: [{ id: 'p1' }], meta: { total: isWindowed(url) ? 2 : 4 } }),
    };

    const client = createFakeClient({
        handlers: Object.fromEntries(
            Object.entries({ ...defaults, ...handlers })
                .map(([key, handler]) => [PATHS[key as keyof typeof PATHS], handler]),
        ),
    });

    const errors : unknown[] = [];
    const realmId = ref<string | undefined>('r1');
    const window = ref<DashboardWindow>('30d');
    const listView = ref<DashboardAnalysisView>('progress');
    const scope = effectScope();

    const stats = scope.run(() => useDashboardStats({
        client,
        listView,
        now: () => NOW,
        realmId,
        reporter: createFailureReporter((error) => {
            errors.push(error);
        }),
        window,
    }))!;

    return {
        client,
        errors,
        listView,
        realmId,
        scope,
        stats,
        urls: () => client.requests.map((request) => decodeURIComponent(request.url)),
        window,
    };
}

describe('buildWindowStart', () => {
    it.each([
        ['24h', '2026-12-28T15:00:00.000Z'],
        ['7d', '2026-12-23T00:00:00.000Z'],
        ['30d', '2026-11-30T00:00:00.000Z'],
        ['90d', '2026-10-01T00:00:00.000Z'],
    ] as const)('should begin %s at a whole hour or day in UTC', (window, start) => {
        expect(buildWindowStart(window, NOW)).toBe(start);
    });
});

describe('resolveNodeHealth', () => {
    it('should count the errors', () => {
        expect(resolveNodeHealth({ online: true }, [
            { status: 'ok' },
            { status: 'error' },
            { status: 'error' },
        ])).toEqual({ state: 'error', errors: 2 });
    });

    it('should be healthy with working and disabled components', () => {
        expect(resolveNodeHealth({ online: true }, [
            { status: 'ok' },
            { status: 'disabled' },
        ])).toEqual({ state: 'healthy', errors: 0 });
    });

    it('should not call a node healthy that reported nothing', () => {
        expect(resolveNodeHealth({ online: true }, [])).toEqual({ state: 'none', errors: 0 });
    });

    it.each([
        ['working', [{ status: 'ok' }]],
        ['faulty', [{ status: 'error' }]],
        ['no', []],
    ] as const)('should be offline with %s components', (_label, components) => {
        expect(resolveNodeHealth({ online: false }, components).state).toBe('offline');
    });
});

describe('useDashboardStats', () => {
    it('should answer every card', async () => {
        const { stats } = createSuite();

        expect(stats.cards.analyses.value).toEqual({ forbidden: false });

        await stats.load();

        expect(stats.cards.analyses.value).toEqual({
            created: 4,
            forbidden: false,
            total: 11,
            values: {
                failed: 1, 
                finished: 5, 
                progress: 2, 
                waiting: 3, 
            },
        });
        expect(stats.cards.nodes.value).toMatchObject({ total: 12, values: { online: 11, offline: 1 } });
        expect(stats.cards.projectNodes.value).toMatchObject({
            created: 1,
            total: 9,
            values: {
                approved: 6, 
                pending: 2, 
                rejected: 1, 
            },
        });
        expect(stats.cards.analysisNodes.value).toMatchObject({ total: 7, values: { pending: 0 } });
        expect(stats.cards.projects.value).toEqual({
            created: 2,
            forbidden: false,
            total: 4,
        });
        expect(stats.analyses.value).toEqual([{ id: 'a1' }]);
    });

    it('should count what the lists show where a grant is decided per row', async () => {
        // the statistic counts nothing then
        const nothing = () => ({ data: [], meta: { total: 0 } });
        const { stats } = createSuite({ analyses: nothing, analysisNodes: nothing });

        await stats.load();

        expect(stats.cards.analyses.value).toEqual({
            created: 4,
            forbidden: false,
            total: 11,
            values: undefined,
        });
        expect(stats.cards.analysisNodes.value).toEqual({
            created: 6,
            forbidden: false,
            total: 7,
            values: undefined,
        });
    });

    it('should keep the total when only the states cannot be read', async () => {
        let failing = false;
        const states = [{ executionStatus: 'executed', count: 11 }];
        const { errors, stats } = createSuite({ analyses: () => (failing ? fakeResponse(500) : { data: states, meta: { total: 11 } }) });

        await stats.load();
        expect(stats.cards.analyses.value.values).toMatchObject({ finished: 11 });

        failing = true;
        await stats.load();

        // the states of before would not add up to it
        expect(stats.cards.analyses.value).toEqual({
            created: 4,
            forbidden: false,
            total: 11,
            values: undefined,
        });
        expect(errors).toHaveLength(1);
    });

    it('should know the states of an empty realm', async () => {
        const nothing = () => ({ data: [], meta: { total: 0 } });
        const { stats } = createSuite({
            analyses: nothing,
            analysisNodes: nothing,
            analysisNodeList: nothing,
            list: nothing,
        });

        await stats.load();

        expect(stats.cards.analyses.value).toMatchObject({ total: 0, values: { finished: 0 } });
        expect(stats.cards.analysisNodes.value).toMatchObject({ total: 0, values: { pending: 0 } });
    });

    it('should count the realm of the user, and its nodes where it is on either side', async () => {
        const { stats, urls } = createSuite();

        await stats.load();

        const find = (path: string) => {
            const matches = urls().filter((url) => url.includes(`test/${path}`));

            expect(matches.length).toBeGreaterThan(0);

            return matches;
        };

        for (const url of [...find('projects'), ...find('analyses')]) {
            expect(url).toContain('eq(realmId,\'r1\')');
        }

        for (const url of find('project-nodes/@stats')) {
            expect(url).toContain('or(eq(projectRealmId,\'r1\'),eq(nodeRealmId,\'r1\'))');
        }

        for (const url of find('analysis-nodes/@stats')) {
            expect(url).toContain('or(eq(analysisRealmId,\'r1\'),eq(nodeRealmId,\'r1\'))');
        }

        for (const url of find('nodes/@stats')) {
            expect(url).toContain('eq(hidden,\'false\')');
            expect(url).not.toContain('r1');
        }
    });

    it('should read only the windowed numbers again for another window', async () => {
        const {
            client, 
            stats, 
            urls, 
            window, 
        } = createSuite();

        await stats.load();

        const { length } = client.requests;

        window.value = '24h';
        expect(stats.cards.analyses.value.total).toBe(11);
        expect(stats.cards.analyses.value.created).toBeUndefined();
        expect(stats.cards.projects.value).toEqual({ forbidden: false, total: 4 });

        await flush();

        const next = urls().slice(length);

        expect(next).toHaveLength(5);
        expect(next.every((url) => url.includes('2026-12-28T15:00:00.000Z'))).toBe(true);
        expect(urls().filter((url) => url.includes('bucket'))).toEqual([]);
    });

    it('should drop a late answer of another window', async () => {
        const pending : (() => void)[] = [];
        const { stats, window } = createSuite({
            list: ({ url }) => {
                const answer = (total: number) => ({ data: [], meta: { total } });

                if (decodeURIComponent(url).includes('2026-11-30')) {
                    return new Promise((resolve) => {
                        pending.push(() => resolve(answer(30)));
                    });
                }

                return answer(24);
            },
        });

        void stats.load();
        await flush();

        window.value = '24h';
        await flush();
        expect(stats.cards.analyses.value.created).toBe(24);
        expect(pending).toHaveLength(1);

        pending[0]!();
        await flush();
        expect(stats.cards.analyses.value.created).toBe(24);
    });

    it('should never show the numbers of another realm', async () => {
        const {
            errors, 
            realmId, 
            stats, 
        } = createSuite({
            analyses: ({ url }) => (decodeURIComponent(url).includes('\'r2\'') ?
                fakeResponse(500) :
                { data: [{ executionStatus: 'executed', count: 11 }], meta: { total: 11 } }),
        });

        await stats.load();
        expect(stats.cards.analyses.value.total).toBe(11);

        realmId.value = 'r2';

        // at once, before anything is rendered or answered
        expect(stats.cards.analyses.value).toEqual({ forbidden: false });
        expect(stats.cards.projects.value.total).toBeUndefined();
        expect(stats.analyses.value).toBeUndefined();

        await flush();
        expect(stats.cards.analyses.value.values).toBeUndefined();
        expect(stats.cards.projects.value.total).toBe(4);
        expect(errors).toHaveLength(1);
    });

    it('should count the projects without reading them', async () => {
        const { stats, urls } = createSuite();

        await stats.load();

        const reads = urls().filter((url) => url.includes('test/projects'));

        expect(reads).toHaveLength(2);
        expect(reads.filter(isWindowed)).toHaveLength(1);
        expect(reads.every((url) => /page\[limit\]=1(&|$)/.test(url) && /fields=id(&|$)/.test(url))).toBe(true);
    });

    it('should hide only the card that may not be read, without a report', async () => {
        const { errors, stats } = createSuite({
            analysisNodes: () => fakeResponse(403),
            analysisNodeList: () => fakeResponse(403),
        });

        await stats.load();

        expect(stats.cards.analysisNodes.value.forbidden).toBe(true);
        expect(stats.cards.projectNodes.value.forbidden).toBe(false);
        expect(stats.forbidden.value).toBe(false);
        expect(errors).toEqual([]);
    });

    it('should tell when nothing may be read', async () => {
        const forbid = () => fakeResponse(403);
        const { stats } = createSuite({
            analyses: forbid,
            analysisNodes: forbid,
            analysisNodeList: forbid,
            list: forbid,
            nodes: forbid,
            projectList: forbid,
            projectNodes: forbid,
        });

        expect(stats.forbidden.value).toBe(false);
        await stats.load();
        expect(stats.forbidden.value).toBe(true);
    });

    it('should keep the last numbers of a realm and report a lasting failure once', async () => {
        let failing = false;
        const answer = (total: number) : FakeHandler => () => (failing ?
            fakeResponse(500) :
            { data: [{ online: true, count: total }], meta: { total } });
        const { errors, stats } = createSuite({ nodes: answer(3), projectList: answer(1) });

        await stats.load();
        failing = true;
        await stats.load();
        await stats.load();

        expect(stats.cards.nodes.value.total).toBe(3);
        expect(stats.cards.projects.value.total).toBe(1);
        expect(errors).toHaveLength(1);

        failing = false;
        await stats.load();
        failing = true;
        await stats.load();
        expect(errors).toHaveLength(2);
    });

    it('should read the analyses in progress or the latest ones', async () => {
        const {
            listView, 
            stats, 
            urls, 
        } = createSuite();

        await stats.load();

        const lists = () => urls().filter((url) => /analyses\?/.test(url) && !isCount(url));

        expect(lists()[0]).toContain('page[limit]=10');
        expect(lists()[0]).toContain('executionStatus');

        expect(stats.analysesFailed.value).toBe(false);
        listView.value = 'latest';
        expect(stats.analyses.value).toBeUndefined();
        await flush();
        expect(lists()).toHaveLength(2);
        expect(lists()[1]).not.toContain('executionStatus');
    });

    it('should tell a list that failed from one that was not asked yet', async () => {
        const { realmId, stats } = createSuite({
            list: ({ url }) => (decodeURIComponent(url).includes('\'r2\'') ?
                { data: [], meta: { total: 0 } } :
                fakeResponse(500)),
        });

        const getText = () => {
            const wrapper = mount(DashboardAnalysisTable, {
                props: {
                    data: stats.analyses.value as Analysis[] | undefined, 
                    failed: stats.analysesFailed.value, 
                    view: 'latest', 
                },
                global: { plugins: [vuecs] },
            });
            const output = wrapper.text();

            wrapper.unmount();

            return output;
        };

        expect(getText()).not.toContain('not available');
        await stats.load();
        expect(getText()).toContain('The analyses are not available.');

        realmId.value = 'r2';
        expect(getText()).not.toContain('not available');
        await flush();
        expect(getText()).toContain('No analyses yet');
    });

    it('should read nothing without a realm or once disposed', async () => {
        const {
            client, 
            realmId, 
            scope, 
            stats, 
        } = createSuite();

        realmId.value = undefined;
        await stats.load();
        expect(client.requests).toHaveLength(0);

        scope.stop();
        realmId.value = 'r1';
        await stats.load();
        expect(client.requests).toHaveLength(0);
    });
});

describe('useVisibleRefresh', () => {
    afterEach(() => {
        vi.useRealTimers();
        Reflect.deleteProperty(document, 'visibilityState');
    });

    const setVisibility = async (value: DocumentVisibilityState) => {
        Object.defineProperty(document, 'visibilityState', { configurable: true, value });
        document.dispatchEvent(new Event('visibilitychange'));
        await nextTick();
    };

    function mountRefresh() {
        const calls : number[] = [];
        const wrapper = mount(defineComponent({
            setup() {
                useVisibleRefresh(() => {
                    calls.push(Date.now());
                }, 60_000);

                return () => null;
            },
        }));

        return { calls, wrapper };
    }

    it('should load once mounted and then every minute', async () => {
        vi.useFakeTimers();

        const { calls, wrapper } = mountRefresh();

        expect(calls).toHaveLength(1);
        await vi.advanceTimersByTimeAsync(180_000);
        expect(calls).toHaveLength(4);
        expect(vi.getTimerCount()).toBe(1);

        wrapper.unmount();
        expect(vi.getTimerCount()).toBe(0);
    });

    it('should not load while the tab is hidden and catch up afterwards', async () => {
        vi.useFakeTimers();

        const { calls, wrapper } = mountRefresh();

        await vi.advanceTimersByTimeAsync(30_000);
        await setVisibility('hidden');
        await vi.advanceTimersByTimeAsync(600_000);
        expect(calls).toHaveLength(1);
        expect(vi.getTimerCount()).toBe(0);

        await setVisibility('visible');
        expect(calls).toHaveLength(2);
        await vi.advanceTimersByTimeAsync(60_000);
        expect(calls).toHaveLength(3);
        expect(vi.getTimerCount()).toBe(1);

        wrapper.unmount();
    });

    it('should keep the pace when the tab was hidden for a moment', async () => {
        vi.useFakeTimers();

        const { calls, wrapper } = mountRefresh();

        await vi.advanceTimersByTimeAsync(30_000);
        await setVisibility('hidden');
        await setVisibility('visible');
        expect(calls).toHaveLength(1);
        await vi.advanceTimersByTimeAsync(30_000);
        expect(calls).toHaveLength(2);

        wrapper.unmount();
    });
});
