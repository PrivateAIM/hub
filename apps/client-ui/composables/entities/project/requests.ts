/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { injectCoreHTTPClient } from '@privateaim/client-vue';
import { AnalysisNodeApprovalStatus, DomainSubType, DomainType } from '@privateaim/core-kit';
import { and, eq } from '@rapiq/core';
import type { InjectionKey } from 'vue';
import { inject, provide } from 'vue';
import { useApprovalRequests } from '../../approval-requests';
import type { EntityCountQuery } from '../../entity-counts';
import type { ProjectRequests, ProjectRequestsOptions } from './types';

const ProjectRequestsKey: InjectionKey<ProjectRequests> = Symbol('ProjectRequests');

/**
 * How many analyses of a project ask the nodes of a realm for a decision, by
 * decision, kept live.
 */
export function useProjectRequests(options: ProjectRequestsOptions) : ProjectRequests {
    const { projectId, ...rest } = options;
    const api = injectCoreHTTPClient();

    return useApprovalRequests({
        ...rest,
        // its events name no project: one of another project counts again, too
        type: DomainType.ANALYSIS_NODE,
        inType: DomainSubType.ANALYSIS_NODE_IN,
        queries: (realmId) => {
            const countStatus = (status: AnalysisNodeApprovalStatus | null) : EntityCountQuery => (page) => api.analysisNode.getMany({
                fields: ['id'],
                filters: and(
                    eq('analysis.projectId', projectId),
                    eq('nodeRealmId', realmId),
                    eq('approvalStatus', status),
                ),
                ...page,
            });

            return {
                pending: countStatus(null),
                approved: countStatus(AnalysisNodeApprovalStatus.APPROVED),
                rejected: countStatus(AnalysisNodeApprovalStatus.REJECTED),
            };
        },
    });
}

/** Share the requests of the project with the analyses pages. */
export function provideProjectRequests(context: ProjectRequests) {
    provide(ProjectRequestsKey, context);
}

export function injectProjectRequests() : ProjectRequests {
    const context = inject(ProjectRequestsKey);

    if (!context) {
        throw new Error('The project requests are provided by the analyses pages only.');
    }

    return context;
}
