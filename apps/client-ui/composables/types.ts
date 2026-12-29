/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { ComputedRef, Ref } from 'vue';

/**
 * A list request, made with the page it is handed: only the total of the
 * answer is read.
 */
export type EntityCountQuery = (
    page: { pagination: { limit: number } },
) => Promise<{ meta: { total?: number } }>;

export type EntityCountsOptions<K extends string> = {
    /** Read on every load, so the queries follow the scope of the caller. */
    queries: () => Record<K, EntityCountQuery>,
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
    /**
     * The counter stored with the project, which follows the live updates of
     * the project: a change of it is a refresh.
     */
    stored?: () => number | undefined,
    onError?: (error: unknown) => void,
};

export type ProjectAnalysesCountKey = 'analyses' | 'progress' | 'finished' | 'failed';

export type ProjectAnalyses = {
    counts: Ref<Partial<Record<ProjectAnalysesCountKey, number>>>,
    /** Grows with every refresh after the first load: a list reloads on it. */
    revision: Ref<number>,
    /** Count again and tell the lists, debounced. */
    refresh: () => void,
};

export type ProjectAnalysesContext = ProjectAnalyses & {
    /** Whether the user gets the analyses pages of the project. */
    visible: ComputedRef<boolean>,
};

/** What a list tells its slots about its last load. */
export type ListState = { busy: boolean, meta: { total?: number } };

export type ProjectRequestsOptions = {
    projectId: string,
    /** The realm whose nodes are asked. */
    realmId: () => string | undefined,
    onError?: (error: unknown) => void,
};

export type ProjectRequestsCountKey = 'pending' | 'approved' | 'rejected';

export type ProjectRequests = {
    counts: Ref<Partial<Record<ProjectRequestsCountKey, number>>>,
    /** Count again at once, e.g. after a decision made on the page. */
    load: () => Promise<void>,
    /** Grows with every live change: a list reloads on it. */
    revision: Ref<number>,
};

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
