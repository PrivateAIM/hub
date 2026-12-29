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
import type { DashboardAnalysisView, DashboardWindow } from '../components/dashboard/types';

/**
 * A list request, made with the page it is handed: only the total of the
 * answer is read.
 */
export type EntityCountQuery = (
    page: { pagination: { limit: number } },
) => Promise<{ meta: { total?: number } }>;

export type EntityCountsOptions<K extends string> = {
    /** Read on every load, so the queries follow the scope of the caller. */
    queries: () => Partial<Record<K, EntityCountQuery>>,
    /**
     * What the numbers are about, e.g. a realm id. Once it changed, the next
     * load clears the old numbers first.
     */
    scope?: () => string,
    /** Called once per lasting failure, never for a 403. */
    onError?: (error: unknown) => void,
};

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

/** What a list tells its slots about its last load. */
export type ListState = { busy: boolean, meta: { total?: number } };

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

export type IncomingProjectsOptions = Omit<ApprovalRequestsOptions<string>, 'type' | 'inType' | 'queries'>;

export type IncomingProjects = ApprovalRequests<'total' | 'approved' | 'rejected' | 'pending'>;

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

export type ProjectRequestsOptions = IncomingProjectsOptions & { projectId: string };

export type ProjectRequests = ApprovalRequests<'pending' | 'approved' | 'rejected'>;

/** The values in the URL, by filter of the panel. */
export type AnalysisFilterValues = Partial<
    Record<'q' | 'in' | 'status' | 'stage' | 'node' | 'creator' | 'realm', string>
>;

export type AnalysisFilterContext = {
    /** The rows of the list: analyses, or the requests of analyses to nodes. */
    target?: 'analysis' | 'request',
    /** The signed-in user. */
    userId?: string,
};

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

export type FailureReporter = {
    /** `key` stands for the read that failed. */
    failed: (key: unknown, error: unknown) => void,
    settled: (key: unknown) => void,
};

export type DashboardReadOptions<T> = {
    /**
     * `assertCurrent` throws once a later load took over: a read of several
     * pages calls it before each of them.
     */
    read: (realmId: string, assertCurrent: () => void) => Promise<T>,
    /** The realm of the user. Nothing is read without one. */
    realmId: Readonly<Ref<string | null | undefined>>,
    /** What else the value depends on, e.g. a time range. */
    scope?: () => string,
    reporter: FailureReporter,
};

export type DashboardRead<T> = {
    /** Undefined until it is known. */
    value: Ref<T | undefined>,
    busy: Ref<boolean>,
    /** Whether the last load failed, apart from a 403. */
    failed: Ref<boolean>,
    /** Whether the last answer was a 403. */
    forbidden: Ref<boolean>,
    load: () => Promise<void>,
};

export type DashboardStatsOptions = {
    client: Pick<ICoreClient, 'analysis' | 'analysisNode' | 'project' | 'projectNode'>,
    realmId: DashboardReadOptions<unknown>['realmId'],
    window: Readonly<Ref<DashboardWindow>>,
    listView: Readonly<Ref<DashboardAnalysisView>>,
    reporter: FailureReporter,
    now?: () => Date,
};

export type DashboardCard<K extends string> = {
    forbidden: boolean,
    total?: number,
    /** How many of them the selected time range added. */
    created?: number,
    /** Undefined while they are not known, also next to a known total. */
    values?: Record<K, number>,
};

export type NodeHealthOptions = {
    client: Pick<ICoreClient, 'node' | 'nodeComponent'>,
    realmId: DashboardReadOptions<unknown>['realmId'],
    reporter: FailureReporter,
};
