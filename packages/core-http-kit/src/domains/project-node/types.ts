/*
 * Copyright (c) 2024-2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { ProjectNode } from '@privateaim/core-kit';
import type { IEntityAPI } from '../types';
import type { IEntityStatsAPI } from '../stats';

export type ProjectNodeCreatePayload = Pick<ProjectNode, 'projectId' | 'nodeId'>;

export type ProjectNodeUpdatePayload = Partial<Pick<ProjectNode, 'approvalStatus' | 'comment'>>;

/**
 * What `getStats` groups by, besides the bucket of `createdAt`.
 */
export type ProjectNodeStatsGroups = Pick<ProjectNode, 'approvalStatus'>;

export interface IProjectNodeAPI extends
    IEntityAPI<ProjectNode, ProjectNodeCreatePayload, ProjectNodeUpdatePayload>,
    IEntityStatsAPI<ProjectNode, ProjectNodeStatsGroups> {}
