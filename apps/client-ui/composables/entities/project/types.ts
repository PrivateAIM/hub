/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { ProjectApprovalState } from '@privateaim/client-vue';
import type { ComputedRef, Ref } from 'vue';
import type { ApprovalRequests, ApprovalRequestsOptions } from '../../approval-requests';
import type { ProjectNodeAdd } from '../project-node/types';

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
