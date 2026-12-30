/*
 * Copyright (c) 2021-2024.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { Client, Realm, User } from '@authup/core-kit';
import type { MasterImage } from '../master-image';
import type { ProjectNode } from '../project-node';

export type Project = {
    id: string;

    /**
     * URL-friendly identifier (slug). Unique. Auto-generated on creation when
     * not provided.
     */
    name: string;

    /**
     * Human-readable label shown in the UI. Falls back to `name` when not set.
     */
    displayName: string | null;

    description: string | null;

    // ------------------------------------------------------------------

    nodes: number;

    analyses: number;

    /**
     * Assignments of nodes to the project, to filter by `approvalStatus` only: no response contains them.
     */
    projectNodes?: ProjectNode[];

    // ------------------------------------------------------------------

    createdAt: string;

    updatedAt: string;

    // ------------------------------------------------------------------

    realmId: Realm['id'];

    clientId: Client['id'] | null;

    robotId: Client['id'] | null;

    userId: User['id'] | null;

    masterImageId: MasterImage['id'] | null;

    masterImage: MasterImage | null;
};
