/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { ProjectApprovalState } from '@privateaim/client-vue';
import type { ICoreClient } from '@privateaim/core-http-kit';
import type { 
    AnalysisNodeApprovalStatus, 
    DomainSubType, 
    DomainType, 
    Node, 
    ProjectNodeApprovalStatus, 
} from '@privateaim/core-kit';
import type { ComputedRef, Ref } from 'vue';
import type { EntityCountQuery } from '../entity/types';

export type ProjectAnalysesOptions = {
    projectId: string,
    /** The realm of the project: only it gets the events of its analyses. */
    realmId: () => string | undefined,
    /**
     * The counter stored with the project, which follows the live updates of
     * the project: a change of it is a refresh.
     */
    stored?: () => number | undefined,
    onError?: (error: unknown) => void,
};

export type ProjectAnalysesCountKey = 'analyses' | 'progress' | 'finished' | 'failed';

export type ProjectAnalyses = {
    /** The numbers by state are there while a page demands them. */
    counts: Ref<Partial<Record<ProjectAnalysesCountKey, number>>>,
    /** Grows with every refresh after the first load: a list reloads on it. */
    revision: Ref<number>,
    /** Grows with a refresh after which other analyses may belong to the project. */
    membership: Ref<number>,
    /** Count again and tell the lists, debounced. */
    refresh: () => void,
    /** The same after an analysis was added or removed. */
    refreshMembership: () => void,
    /** Call it in the setup of a page that shows the numbers by state. */
    demandStates: () => void,
};

export type ProjectAnalysesContext = ProjectAnalyses & {
    /** Whether the user may open the list of the analyses. */
    canOpenList: ComputedRef<boolean>,
};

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

export type ProjectApprovalsOptions = {
    /** The realm of the projects. */
    realmId: () => string | undefined,
    onError?: (error: unknown) => void,
};

export type ProjectApprovalsCountKey = 'total' | ProjectApprovalState;

export type ProjectApprovals = {
    counts: Ref<Partial<Record<ProjectApprovalsCountKey, number>>>,
    /** Count again at once, e.g. after a change made on the page. */
    load: () => Promise<void>,
    /** Counts the changes of the nodes: a list filtered by the approval is outdated. */
    revision: Ref<number>,
};

export type ProjectRequestsOptions = Omit<ApprovalRequestsOptions<string>, 'type' | 'inType' | 'queries'> & {
    projectId: string,
};

export type ProjectRequests = ApprovalRequests<'pending' | 'approved' | 'rejected'>;

export type ProjectNodesOptions = {
    projectId: string,
    /** Whether the project belongs to the realm of the user. */
    owner: () => boolean,
    /** The counter stored with the project, as for its analyses. */
    stored?: () => number | undefined,
    onError?: (error: unknown) => void,
};

export type ProjectNodesCountKey = 'nodes' | 'approved';

export type ProjectNodes = {
    counts: Ref<Partial<Record<ProjectNodesCountKey, number>>>,
    /** Count again at once, e.g. after a change made on the page. */
    load: () => Promise<void>,
    /** Count again and tell the lists, debounced. */
    refresh: () => void,
    /** The same at once, instead of a debounced one that waits. */
    refreshNow: () => Promise<void>,
    /** Grows with every refresh after the first load: a list reloads on it. */
    revision: Ref<number>,
    /** Call it in the setup of a page that shows the approved nodes. */
    demandApproved: () => void,
};

export type ProjectNodesContext = ProjectNodes & {
    /** The nodes to add: it goes on while the user opens other pages of the project. */
    add: ProjectNodeAdd,
};

export type ProjectNodeFilterValues = Partial<Record<'q' | 'status' | 'type', string>>;

export type ProjectNodeAddOptions = {
    client: Pick<ICoreClient, 'projectNode'>,
    projectId: string,
    /** Called after every submit, once `busy` is false again. */
    onFinished?: () => void,
};

export type ProjectNodeAddFailure = { nodeId: string, message: string };

export type ProjectNodeAdd = {
    /** The ids of the nodes to add. */
    selected: Ref<string[]>,
    /** The nodes the last submit could not add. */
    failed: Ref<ProjectNodeAddFailure[]>,
    /** What to tell the user about them. */
    messages: Ref<string[]>,
    /** How many nodes the running submit still has to try. */
    waiting: Ref<number>,
    busy: Ref<boolean>,
    toggle: (node: Pick<Node, 'id' | 'name'>) => void,
    /** Drop the selection and the failures, unless it is busy. */
    reset: () => void,
    /** Resolves true once every selected node is added. */
    submit: () => Promise<boolean>,
};

export type ProjectNodeCandidate = Pick<Node, 'id' | 'name' | 'type'> & {
    /** The name of its realm, unless the user may not read it. */
    realm?: string,
};

export type ProjectNodeCandidatesOptions = {
    client: Pick<ICoreClient, 'node' | 'projectNode'>,
    projectId: string,
    readRealms: () => Promise<{
        id: string, 
        name: string, 
        displayName?: string | null 
    }[]>,
};
