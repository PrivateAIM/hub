/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { 
    AnalysisNodeApprovalStatus, 
    DomainSubType, 
    DomainType, 
    ProjectNodeApprovalStatus, 
} from '@privateaim/core-kit';
import type { Ref } from 'vue';
import type { EntityCountQuery } from '../entity-counts';

export type ApprovalRequestsOptions<K extends string> = {
    /** The assignments of nodes the requests are. */
    type: `${DomainType.ANALYSIS_NODE}` | `${DomainType.PROJECT_NODE}`,
    /** The subscription for those a realm receives. */
    inType: `${DomainSubType.ANALYSIS_NODE_IN}` | `${DomainSubType.PROJECT_NODE_IN}`,
    queries: (realmId: string | null) => Partial<Record<K, EntityCountQuery>>,
    /** The realm whose nodes are asked. */
    realmId: () => string | undefined,
    /** Whether the user may open the requests: else nothing is counted. */
    enabled: Ref<boolean>,
    onError?: (error: unknown) => void,
};

export type ApprovalDecision = {
    id: string,
    approvalStatus?: `${AnalysisNodeApprovalStatus | ProjectNodeApprovalStatus}` | null,
};

export type ApprovalRequests<K extends string> = {
    counts: Ref<Partial<Record<K, number>>>,
    /** Count again at once, e.g. after a decision made on the page. */
    load: () => Promise<void>,
    /**
     * Count again after a decision made on the page, whose own live event is
     * then no news. The caller reloads its list.
     */
    settle: (decision: ApprovalDecision) => Promise<void>,
    /** Grows with every live change: a list reloads on it. */
    revision: Ref<number>,
};
