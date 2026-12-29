/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { AnalysisState } from '@privateaim/client-vue';
import { buildAnalysisStateCondition, countAnalysisStates } from '@privateaim/client-vue';
import type { EntityStatsRow, StatsBucketUnit } from '@privateaim/core-http-kit';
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
import {
    DASHBOARD_WINDOWS,
    buildAnalysisSeries,
    buildBucketAxis,
    countProjectStates,
    sumCounts,
} from '../components/dashboard/helpers';
import type { AnalysisVolume, ProjectState } from '../components/dashboard/types';
import { useDashboardRead } from './dashboard-read';
import type { DashboardCard, DashboardRead, DashboardStatsOptions } from './types';

const LIST_LIMIT = 6;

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

/** Counts per bucket. The total of the answer is not limited to the window. */
const perBucket = (unit: StatsBucketUnit, axis: string[], condition: ICondition, groups: string[] = []) => ({
    aggregates: ['count' as const],
    filters: and(condition, gte('createdAt', axis[0]!)),
    groups: defineGroups([{ name: 'bucket', params: ['createdAt', unit] }, ...groups]),
});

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
    volume: ComputedRef<AnalysisVolume | undefined>,
    /** The analyses of the table, undefined until they are known. */
    analyses: Ref<Analysis[] | undefined>,
    analysesBusy: Ref<boolean>,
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

    const useCurrent = <T>(read: (realmId: string) => Promise<T>) => useDashboardRead({
        read, 
        realmId, 
        reporter, 
    });

    const useWindowed = <T>(
        read: (realmId: string, unit: StatsBucketUnit, axis: string[]) => Promise<T>,
    ) => useDashboardRead({
        read: (realm) => read(realm, DASHBOARD_WINDOWS[window.value].unit, buildBucketAxis(window.value, now())),
        realmId,
        reporter,
        scope: () => window.value,
    });

    const current = {
        // the server can neither group nor filter by the two numbers
        projects: useCurrent(async (realm) => {
            const rows = await getManyAll((pagination) => client.project.getMany({
                fields: ['id', 'nodes', 'analyses'],
                filters: byRealm(realm),
                pagination,
                sorts: { createdAt: 'ASC' },
            }));

            return { total: rows.length, values: countProjectStates(rows) };
        }),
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

    const windowed = {
        projects: useWindowed(async (realm, unit, axis) => {
            const { data } = await client.project.getStats(perBucket(unit, axis, byRealm(realm)));

            return sumCounts(data);
        }),
        analyses: useWindowed(async (realm, unit, axis) => {
            const name = window.value;
            const { data } = await client.analysis.getStats(perBucket(unit, axis, byRealm(realm), ANALYSIS_GROUPS));

            return {
                created: sumCounts(data),
                volume: {
                    axis, 
                    series: buildAnalysisSeries(axis, data), 
                    window: name, 
                },
            };
        }),
        nodes: useWindowed(async (_realm, unit, axis) => {
            const { data } = await client.node.getStats(perBucket(unit, axis, byVisibility()));

            return sumCounts(data);
        }),
        projectNodes: useWindowed(async (realm, unit, axis) => {
            const { data } = await client.projectNode.getStats(perBucket(unit, axis, byProjectNodeRealm(realm)));

            return sumCounts(data);
        }),
        analysisNodes: useWindowed(async (realm, unit, axis) => {
            const { data } = await client.analysisNode.getStats(perBucket(unit, axis, byAnalysisNodeRealm(realm)));

            return sumCounts(data);
        }),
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
        created: () => number | undefined,
        window: Pick<DashboardRead<unknown>, 'forbidden'>,
    ) => computed<DashboardCard<K>>(() => ({
        ...stats.value.value,
        created: created(),
        forbidden: stats.forbidden.value || window.forbidden.value,
    }));

    const cards = {
        projects: defineCard(current.projects, () => windowed.projects.value.value, windowed.projects),
        analyses: defineCard(current.analyses, () => windowed.analyses.value.value?.created, windowed.analyses),
        nodes: defineCard(current.nodes, () => windowed.nodes.value.value, windowed.nodes),
        projectNodes: defineCard(current.projectNodes, () => windowed.projectNodes.value.value, windowed.projectNodes),
        analysisNodes: defineCard(current.analysisNodes, () => windowed.analysisNodes.value.value, windowed.analysisNodes),
    };

    return {
        analyses: list.value,
        analysesBusy: list.busy,
        cards,
        forbidden: computed(() => Object.values(cards).every((card) => card.value.forbidden)),
        load,
        volume: computed(() => windowed.analyses.value.value?.volume),
    };
}
