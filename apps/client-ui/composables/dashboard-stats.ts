/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { AnalysisState } from '@privateaim/client-vue';
import { buildAnalysisStateCondition, countAnalysisStates } from '@privateaim/client-vue';
import type { EntityStatsRow } from '@privateaim/core-http-kit';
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
import { buildWindowStart, sumCounts } from '../components/dashboard/helpers';
import { useDashboardRead } from './dashboard-read';
import type {
    DashboardCard,
    DashboardRead,
    DashboardReadOptions,
    DashboardStatsOptions,
} from './types';

const LIST_LIMIT = 10;

const ANALYSIS_GROUPS = ['configurationLocked', 'buildStatus', 'distributionStatus', 'executionStatus'];

type CurrentStats<K extends string> = Pick<DashboardCard<K>, 'total' | 'values'>;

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
        projects: ComputedRef<DashboardCard<never>>,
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

    // For the total only. A statistic counts nothing for a grant decided per
    // row, the list does: it says how many there are.
    const countOnly = (condition: ICondition) => ({
        fields: ['id' as const],
        filters: condition,
        pagination: { limit: 1 },
    });
    const countProjects = (condition: ICondition) => client.project.getMany(countOnly(condition));
    const countAnalyses = (condition: ICondition) => client.analysis.getMany(countOnly(condition));
    const countAnalysisNodes = (condition: ICondition) => client.analysisNode.getMany(countOnly(condition));

    const current = {
        projects: useCurrent(async (realm) => {
            const { meta } = await countProjects(byRealm(realm));

            return { total: meta.total };
        }),
        analyses: useCurrent(async (realm) => {
            const { meta } = await countAnalyses(byRealm(realm));

            return { total: meta.total };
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
            const { meta } = await countAnalysisNodes(byAnalysisNodeRealm(realm));

            return { total: meta.total };
        }),
    };

    // a read of their own: without them the total still stands
    const states = {
        analyses: useCurrent(async (realm) => {
            const { data } = await client.analysis.getStats(perState(byRealm(realm), ANALYSIS_GROUPS));

            return data;
        }),
        analysisNodes: useCurrent(async (realm) => {
            const { data } = await client.analysisNode.getStats(perState(byAnalysisNodeRealm(realm), ['approvalStatus']));

            return data;
        }),
    };

    // a statistic has to group by something
    const windowed = {
        projects: useWindowed((realm, condition) => countProjects(and(byRealm(realm), condition))),
        analyses: useWindowed((realm, condition) => countAnalyses(and(byRealm(realm), condition))),
        nodes: useWindowed((_realm, condition) => client.node.getStats(
            perState(and(byVisibility(), condition), ['online']),
        )),
        projectNodes: useWindowed((realm, condition) => client.projectNode.getStats(
            perState(and(byProjectNodeRealm(realm), condition), ['approvalStatus']),
        )),
        analysisNodes: useWindowed((realm, condition) => countAnalysisNodes(and(byAnalysisNodeRealm(realm), condition))),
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
        await Promise.all([loadAll(current), loadAll(states), loadAll(windowed), list.load()]);
    };

    watch(realmId, load);
    watch(window, () => loadAll(windowed));
    watch(listView, () => list.load());

    const defineCard = <K extends string>(
        stats: Pick<DashboardRead<CurrentStats<K>>, 'forbidden' | 'value'>,
        created: DashboardRead<number>,
    ) => computed<DashboardCard<K>>(() => ({
        ...stats.value.value,
        created: created.value.value,
        forbidden: stats.forbidden.value || created.forbidden.value,
    }));

    const withStates = <K extends string, T>(
        stats: DashboardRead<{ total: number }>,
        split: DashboardRead<T[]>,
        count: (rows: T[]) => Record<K, number>,
    ) => ({
        forbidden: computed(() => stats.forbidden.value || split.forbidden.value),
        value: computed<CurrentStats<K>>(() => {
            const total = stats.value.value?.total;
            const rows = split.failed.value ? undefined : split.value.value;

            // what the statistic does not count has states nobody knows, not none
            const isKnown = total !== undefined && !!rows && (total === 0 || rows.length > 0);

            return { total, values: isKnown ? count(rows) : undefined };
        }),
    });

    const cards = {
        projects: defineCard<never>(current.projects, windowed.projects),
        analyses: defineCard(withStates(current.analyses, states.analyses, countAnalysisStates), windowed.analyses),
        nodes: defineCard(current.nodes, windowed.nodes),
        projectNodes: defineCard(current.projectNodes, windowed.projectNodes),
        analysisNodes: defineCard(withStates(current.analysisNodes, states.analysisNodes, countApprovals), windowed.analysisNodes),
    };

    return {
        analyses: list.value,
        analysesFailed: computed(() => list.failed.value || list.forbidden.value),
        cards,
        forbidden: computed(() => Object.values(cards).every((card) => card.value.forbidden)),
        load,
    };
}
