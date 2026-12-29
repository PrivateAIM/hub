/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { AnalysisState } from '@privateaim/client-vue';
import { buildAnalysisStateCondition, countAnalysisStates } from '@privateaim/client-vue';
import type { EntityStatsRow } from '@privateaim/core-http-kit';
import { getManyAll } from '@privateaim/core-http-kit';
import type { Analysis } from '@privateaim/core-kit';
import type { ICondition } from '@rapiq/core';
import {
    and,
    defineGroups,
    eq,
    gte,
    or,
} from '@rapiq/core';
import type { ComputedRef, Ref } from 'vue';
import { computed, watch } from 'vue';
import { buildWindowStart, countProjectStates, sumCounts } from '../components/dashboard/helpers';
import type { ProjectState } from '../components/dashboard/types';
import { useDashboardRead } from './dashboard-read';
import type {
    DashboardCard,
    DashboardRead,
    DashboardReadOptions,
    DashboardStatsOptions,
} from './types';

const LIST_LIMIT = 10;

const ANALYSIS_GROUPS = ['configurationLocked', 'buildStatus', 'distributionStatus', 'executionStatus'];

type CurrentStats<K extends string> = { total: number, values: Record<K, number> };

type ApprovalKey = 'approved' | 'pending' | 'rejected';

function countApprovals(
    rows: EntityStatsRow<{ approvalStatus: string | null }>[],
) : Record<ApprovalKey, number> {
    const count = (status: string | null) => sumCounts(rows.filter((row) => row.approvalStatus === status));

    return {
        approved: count('approved'),
        pending: count(null),
        rejected: count('rejected'),
    };
}

const perState = (condition: ICondition, groups: string[]) => ({
    aggregates: ['count' as const],
    filters: condition,
    groups: defineGroups(groups),
});

const byRealm = (realmId: string) => eq('realmId', realmId);
const byProjectNodeRealm = (realmId: string) => or(eq('projectRealmId', realmId), eq('nodeRealmId', realmId));
const byAnalysisNodeRealm = (realmId: string) => or(eq('analysisRealmId', realmId), eq('nodeRealmId', realmId));
const byVisibility = () => eq('hidden', false);

/**
 * The numbers and the analyses of the dashboard. Every one is a read of its
 * own, so one that fails or may not be read leaves the others alone.
 */
export function useDashboardStats(options: DashboardStatsOptions) : {
    cards: {
        projects: ComputedRef<DashboardCard<ProjectState>>,
        analyses: ComputedRef<DashboardCard<AnalysisState>>,
        nodes: ComputedRef<DashboardCard<'online' | 'offline'>>,
        projectNodes: ComputedRef<DashboardCard<ApprovalKey>>,
        analysisNodes: ComputedRef<DashboardCard<ApprovalKey>>,
    },
    /** The analyses of the table, undefined until they are known. */
    analyses: Ref<Analysis[] | undefined>,
    /** Whether the last read of them got no answer to show. */
    analysesFailed: ComputedRef<boolean>,
    /** Whether the user may read none of the cards. */
    forbidden: ComputedRef<boolean>,
    load: () => Promise<void>,
} {
    const {
        client,
        listView,
        realmId,
        reporter,
        window,
    } = options;

    const now = options.now ?? (() => new Date());

    const useCurrent = <T>(read: DashboardReadOptions<T>['read']) => useDashboardRead({
        read, 
        realmId, 
        reporter, 
    });

    const getWindowStart = () => buildWindowStart(window.value, now());

    const useWindowed = (
        read: (realmId: string, condition: ICondition) => Promise<{ meta: { total: number } }>,
    ) => useDashboardRead({
        read: async (realm) => {
            const { meta } = await read(realm, gte('createdAt', getWindowStart()));

            return meta.total;
        },
        realmId,
        reporter,
        scope: () => window.value,
    });

    const current = {
        // the server can neither group nor filter by the two numbers
        projects: useCurrent((realm, assertCurrent) => getManyAll((pagination) => {
            assertCurrent();

            return client.project.getMany({
                fields: ['id', 'nodes', 'analyses', 'createdAt'],
                filters: byRealm(realm),
                pagination,
                // pages by offset need a unique order
                sorts: { id: 'ASC' },
            });
        })),
        analyses: useCurrent(async (realm) => {
            const { data, meta } = await client.analysis.getStats(perState(byRealm(realm), ANALYSIS_GROUPS));

            return { total: meta.total, values: countAnalysisStates(data) };
        }),
        nodes: useCurrent(async () => {
            const { data, meta } = await client.node.getStats(perState(byVisibility(), ['online']));
            const online = sumCounts(data.filter((row) => row.online));

            return { total: meta.total, values: { online, offline: meta.total - online } };
        }),
        projectNodes: useCurrent(async (realm) => {
            const { data, meta } = await client.projectNode.getStats(perState(byProjectNodeRealm(realm), ['approvalStatus']));

            return { total: meta.total, values: countApprovals(data) };
        }),
        analysisNodes: useCurrent(async (realm) => {
            const { data, meta } = await client.analysisNode.getStats(perState(byAnalysisNodeRealm(realm), ['approvalStatus']));

            return { total: meta.total, values: countApprovals(data) };
        }),
    };

    // a statistic has to group by something
    const windowed = {
        analyses: useWindowed((realm, condition) => client.analysis.getStats(
            perState(and(byRealm(realm), condition), ['executionStatus']),
        )),
        nodes: useWindowed((_realm, condition) => client.node.getStats(
            perState(and(byVisibility(), condition), ['online']),
        )),
        projectNodes: useWindowed((realm, condition) => client.projectNode.getStats(
            perState(and(byProjectNodeRealm(realm), condition), ['approvalStatus']),
        )),
        analysisNodes: useWindowed((realm, condition) => client.analysisNode.getStats(
            perState(and(byAnalysisNodeRealm(realm), condition), ['approvalStatus']),
        )),
    };

    const list = useDashboardRead({
        read: async (realm) => {
            const conditions: ICondition[] = [byRealm(realm)];

            if (listView.value === 'progress') {
                conditions.push(buildAnalysisStateCondition('progress'));
            }

            const { data } = await client.analysis.getMany({
                filters: and(...conditions),
                pagination: { limit: LIST_LIMIT },
                relations: { project: true },
                sorts: { updatedAt: 'DESC' },
            });

            return data;
        },
        realmId,
        reporter,
        scope: () => listView.value,
    });

    const loadAll = async (reads: Record<string, Pick<DashboardRead<unknown>, 'load'>>) => {
        await Promise.all(Object.values(reads).map((read) => read.load()));
    };

    const load = async () => {
        await Promise.all([loadAll(current), loadAll(windowed), list.load()]);
    };

    watch(realmId, load);
    watch(window, () => loadAll(windowed));
    watch(listView, () => list.load());

    const defineCard = <K extends string>(
        stats: DashboardRead<CurrentStats<K>>,
        created: DashboardRead<number>,
    ) => computed<DashboardCard<K>>(() => ({
        ...stats.value.value,
        created: created.value.value,
        forbidden: stats.forbidden.value || created.forbidden.value,
    }));

    const cards = {
        projects: computed<DashboardCard<ProjectState>>(() => {
            const rows = current.projects.value.value;
            const forbidden = current.projects.forbidden.value;

            if (!rows) {
                return { forbidden };
            }

            const start = Date.parse(getWindowStart());

            return {
                created: rows.filter((row) => Date.parse(row.createdAt) >= start).length,
                forbidden,
                total: rows.length,
                values: countProjectStates(rows),
            };
        }),
        analyses: defineCard(current.analyses, windowed.analyses),
        nodes: defineCard(current.nodes, windowed.nodes),
        projectNodes: defineCard(current.projectNodes, windowed.projectNodes),
        analysisNodes: defineCard(current.analysisNodes, windowed.analysisNodes),
    };

    return {
        analyses: list.value,
        analysesFailed: computed(() => list.failed.value || list.forbidden.value),
        cards,
        forbidden: computed(() => Object.values(cards).every((card) => card.value.forbidden)),
        load,
    };
}
