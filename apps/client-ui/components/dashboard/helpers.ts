/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { Node, NodeComponent, Project } from '@privateaim/core-kit';
import { NodeComponentStatus } from '@privateaim/core-kit';
import type {
    DashboardNode,
    DashboardWindow,
    NodeHealth,
    ProjectState,
} from './types';

export const DASHBOARD_WINDOWS: Record<DashboardWindow, {
    label: string,
    unit: 'hour' | 'day',
    length: number,
}> = {
    '24h': {
        label: '24 hours',
        unit: 'hour',
        length: 24,
    },
    '7d': {
        label: '7 days',
        unit: 'day',
        length: 7,
    },
    '30d': {
        label: '30 days',
        unit: 'day',
        length: 30,
    },
    '90d': {
        label: '90 days',
        unit: 'day',
        length: 90,
    },
};

/**
 * When a window began: whole hours or days in UTC, the running one included.
 * So the requests of one hour are equal and the server can cache them.
 */
export function buildWindowStart(window: DashboardWindow, now: Date) : string {
    const { length, unit } = DASHBOARD_WINDOWS[window];
    const back = length - 1;

    return new Date(unit === 'hour' ?
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), now.getUTCHours() - back) :
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - back)).toISOString();
}

export function sumCounts(rows: { count: number }[]) : number {
    return rows.reduce((sum, row) => sum + row.count, 0);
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

/** By name, with `node2` ahead of `node10`. */
export function compareNodes(a: DashboardNode, b: DashboardNode) : number {
    return a.node.name.localeCompare(b.node.name, 'en', { numeric: true });
}
