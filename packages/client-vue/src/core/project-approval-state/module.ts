/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { ProjectNodeApprovalStatus } from '@privateaim/core-kit';
import type { ICondition } from '@rapiq/core';
import { and, eq, ne } from '@rapiq/core';
import type { ProjectApprovalState } from './types';

const FIELD = 'projectNodes.approvalStatus';

/**
 * The projects in a state, as a filter. The server decides each condition over
 * all nodes of the project: `eq` matches when a node has the status (`null`:
 * no decision yet), `ne` when none has.
 */
export function buildProjectApprovalCondition(state: ProjectApprovalState) : ICondition {
    const conditions : Record<ProjectApprovalState, ICondition> = {
        // `ne` alone would match a project without nodes
        approved: and(
            eq(FIELD, ProjectNodeApprovalStatus.APPROVED),
            ne(FIELD, ProjectNodeApprovalStatus.REJECTED),
            ne(FIELD, null),
        ),
        rejected: eq(FIELD, ProjectNodeApprovalStatus.REJECTED),
        pending: and(
            eq(FIELD, null),
            ne(FIELD, ProjectNodeApprovalStatus.REJECTED),
        ),
    };

    return conditions[state];
}
