/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { Node, NodeComponent } from '@privateaim/core-kit';

export type DashboardWindow = '24h' | '7d' | '30d' | '90d';

export type AnalysisListView = 'progress' | 'latest';

export type StatsSegment = {
    key: string,
    label: string,
    value: number,
    /** A css colour. */
    color: string,
};

/** With analyses, with nodes only, or with neither. */
export type ProjectState = 'active' | 'idle' | 'nodeless';

export type NodeHealth = {
    state: 'offline' | 'error' | 'healthy' | 'none',
    /** Reported by the components, also by those of an offline node. */
    errors: number,
};

export type DashboardNode = {
    node: Pick<Node, 'id' | 'name' | 'online' | 'type'>,
    /** Missing until its components are known. */
    health?: NodeHealth,
    components?: NodeComponent[],
};
