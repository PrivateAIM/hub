/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { injectCoreHTTPClient } from '@privateaim/client-vue';
import { DomainSubType, DomainType, ProjectNodeApprovalStatus } from '@privateaim/core-kit';
import type { ICondition } from '@rapiq/core';
import { and, eq } from '@rapiq/core';
import { useApprovalRequests } from './approval-requests';
import type { EntityCountQuery, IncomingProjects, IncomingProjectsOptions } from './types';

/**
 * How many projects ask the nodes of a realm to join, in total and by
 * decision: the rows of `FProjectNodes` with the direction `in`.
 */
export function useIncomingProjects(options: IncomingProjectsOptions) : IncomingProjects {
    const api = injectCoreHTTPClient();

    return useApprovalRequests({
        ...options,
        type: DomainType.PROJECT_NODE,
        inType: DomainSubType.PROJECT_NODE_IN,
        queries: (realmId) => {
            const ofRealm = eq('nodeRealmId', realmId);

            const count = (filters: ICondition) : EntityCountQuery => (page) => api.projectNode.getMany({
                fields: ['id'],
                filters,
                ...page,
            });

            const countStatus = (status: ProjectNodeApprovalStatus | null) => count(and(ofRealm, eq('approvalStatus', status)));

            return {
                total: count(ofRealm),
                approved: countStatus(ProjectNodeApprovalStatus.APPROVED),
                rejected: countStatus(ProjectNodeApprovalStatus.REJECTED),
                pending: countStatus(null),
            };
        },
    });
}
