/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { AnalysisState } from '@privateaim/client-vue';
import { resolveAnalysisState } from '@privateaim/client-vue';
import type { AnalysisStatsGroups, EntityStatsRow, StatsBucketUnit } from '@privateaim/core-http-kit';
import type { Node, NodeComponent, Project } from '@privateaim/core-kit';
import { NodeComponentStatus } from '@privateaim/core-kit';
import type {
    DashboardNode,
    DashboardWindow,
    NetworkLayout,
    NodeHealth,
    PlacedNode,
    ProjectState,
} from './types';

export const DASHBOARD_WINDOWS: Record<DashboardWindow, {
    label: string, 
    unit: StatsBucketUnit, 
    buckets: number 
}> = {
    '24h': {
        label: '24 hours',
        unit: 'hour',
        buckets: 24,
    },
    '7d': {
        label: '7 days',
        unit: 'day',
        buckets: 7,
    },
    '30d': {
        label: '30 days',
        unit: 'day',
        buckets: 30,
    },
    '90d': {
        label: '90 days',
        unit: 'day',
        buckets: 90,
    },
};

export const NETWORK_LIMIT = 20;

/**
 * The start of every bucket of a window in UTC, the current one last. The
 * first is the lower bound to count from.
 */
export function buildBucketAxis(window: DashboardWindow, now: Date) : string[] {
    const { buckets, unit } = DASHBOARD_WINDOWS[window];

    return Array.from({ length: buckets }, (_el, index) => {
        const back = buckets - 1 - index;

        return new Date(unit === 'hour' ?
            Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), now.getUTCHours() - back) :
            Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - back)).toISOString();
    });
}

export function sumCounts(rows: Pick<EntityStatsRow, 'count'>[]) : number {
    return rows.reduce((sum, row) => sum + row.count, 0);
}

export function buildAnalysisSeries(
    axis: string[],
    rows: EntityStatsRow<AnalysisStatsGroups>[],
) : Record<AnalysisState, number[]> {
    const output : Record<AnalysisState, number[]> = {
        failed: axis.map(() => 0),
        finished: axis.map(() => 0),
        progress: axis.map(() => 0),
        waiting: axis.map(() => 0),
    };

    const positions = new Map(axis.map((bucket, index) => [bucket, index]));

    for (const row of rows) {
        const index = positions.get(row.createdAt ?? '');

        if (index !== undefined) {
            output[resolveAnalysisState(row)][index]! += row.count;
        }
    }

    return output;
}

/** The first matching rule wins. */
export function resolveProjectState(input: Pick<Project, 'analyses' | 'nodes'>) : ProjectState {
    if (input.analyses > 0) {
        return 'active';
    }

    return input.nodes === 0 ? 'nodeless' : 'idle';
}

export function countProjectStates(rows: Pick<Project, 'analyses' | 'nodes'>[]) : Record<ProjectState, number> {
    const output : Record<ProjectState, number> = {
        active: 0,
        idle: 0,
        nodeless: 0,
    };

    for (const row of rows) {
        output[resolveProjectState(row)]++;
    }

    return output;
}

export function resolveNodeHealth(
    node: Pick<Node, 'online'>,
    components: readonly Pick<NodeComponent, 'status'>[],
) : NodeHealth {
    const errors = components.filter((component) => component.status === NodeComponentStatus.ERROR).length;

    // the last report of an offline node says nothing about now
    if (!node.online) {
        return { state: 'offline', errors };
    }

    if (errors > 0) {
        return { state: 'error', errors };
    }

    return { state: components.length > 0 ? 'healthy' : 'none', errors };
}

export function describeNodeHealth(health: NodeHealth | undefined) : string {
    switch (health?.state) {
        case 'offline':
            return 'Offline';
        case 'error':
            return `${health.errors} ${health.errors === 1 ? 'error' : 'errors'}`;
        case 'healthy':
            return 'Healthy';
        case 'none':
            return 'No report';
        default:
            return 'Not known';
    }
}

function rankNode({ health, running }: DashboardNode) : number {
    if (running > 0) {
        return 0;
    }

    return health?.state === 'error' ? 1 : 2;
}

/** By name, with `node2` ahead of `node10`. */
export function compareNodes(a: DashboardNode, b: DashboardNode) : number {
    return a.node.name.localeCompare(b.node.name, 'en', { numeric: true });
}

/**
 * The nodes around the hub, clockwise from the top: running ones first, then
 * faulty ones, then by name.
 *
 * @param total how many nodes there are, if not all of them are given
 */
export function layoutNetwork(
    nodes: DashboardNode[],
    limit: number = NETWORK_LIMIT,
    total: number = nodes.length,
) : NetworkLayout {
    const visible = [...nodes]
        .sort((a, b) => rankNode(a) - rankNode(b) || compareNodes(a, b))
        .slice(0, limit);

    return {
        hidden: Math.max(total - visible.length, 0),
        nodes: visible.map((entry, index) : PlacedNode => {
            const angle = (index / visible.length) * 2 * Math.PI;
            const x = Math.sin(angle);

            let anchor : PlacedNode['anchor'] = 'middle';

            if (Math.abs(x) > 0.01) {
                anchor = x > 0 ? 'start' : 'end';
            }

            return {
                ...entry,
                anchor,
                x,
                y: -Math.cos(angle),
            };
        }),
    };
}
