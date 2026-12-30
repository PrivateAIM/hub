/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { AnalysisState } from '@privateaim/client-vue';
import {
    buildAnalysisStateCondition,
    createEntitySocket,
    injectCoreHTTPClient,
} from '@privateaim/client-vue';
import { DomainType } from '@privateaim/core-kit';
import { and, eq } from '@rapiq/core';
import { useDebounceFn } from '@vueuse/core';
import type { InjectionKey } from 'vue';
import {
    computed,
    inject,
    onScopeDispose,
    provide,
    ref,
    watch,
} from 'vue';
import { useEntityCountDemand, useEntityCounts } from '../../entity-counts';
import type { EntityCountQuery } from '../../entity-counts';
import type { 
    ProjectAnalyses, 
    ProjectAnalysesContext, 
    ProjectAnalysesCountKey, 
    ProjectAnalysesOptions, 
} from './types';

const ProjectAnalysesKey: InjectionKey<ProjectAnalysesContext> = Symbol('ProjectAnalyses');

/**
 * How many analyses a project has, by state, kept live. It listens to the
 * analysis events itself: a list reports only the rows it holds.
 */
export function useProjectAnalyses(options: ProjectAnalysesOptions) : ProjectAnalyses {
    const { projectId } = options;
    const api = injectCoreHTTPClient();

    const countState = (state: AnalysisState) : EntityCountQuery => (page) => api.analysis.getMany({
        fields: ['id'],
        filters: and(eq('projectId', projectId), buildAnalysisStateCondition(state)),
        ...page,
    });

    const { demand, isDemanded } = useEntityCountDemand(() => load());

    const { counts, load } = useEntityCounts<ProjectAnalysesCountKey>({
        queries: () => ({
            analyses: (page) => api.analysis.getMany({
                fields: ['id'],
                filters: { projectId },
                ...page,
            }),
            ...(isDemanded() ? {
                progress: countState('progress'),
                finished: countState('finished'),
                failed: countState('failed'),
            } : {}),
        }),
        onError: options.onError,
    });

    const revision = ref(0);
    const membership = ref(0);

    let membershipChanged = false;

    // a running analysis reports its progress in quick succession
    const refresh = useDebounceFn(() => {
        revision.value++;

        if (membershipChanged) {
            membershipChanged = false;
            membership.value++;
        }

        return load();
    }, 1_000, { maxWait: 5_000 });

    onScopeDispose(() => refresh.cancel());

    const refreshMembership = () => {
        membershipChanged = true;

        return refresh();
    };

    createEntitySocket({
        type: DomainType.ANALYSIS,
        realmId: computed(() => options.realmId()),
        processEvent: (event) => event.data.projectId === projectId,
        onCreated: refreshMembership,
        onUpdated: refresh,
        onDeleted: refreshMembership,
    });

    watch(() => options.stored?.(), (_value, previous) => {
        // the first value is the project being read
        if (typeof previous === 'number') {
            refreshMembership();
        }
    });

    return {
        counts,
        demandStates: demand,
        membership,
        refresh,
        refreshMembership,
        revision,
    };
}

/** Share the analyses of the project frame with the pages below it. */
export function provideProjectAnalyses(context: ProjectAnalysesContext) {
    provide(ProjectAnalysesKey, context);
}

export function injectProjectAnalyses() : ProjectAnalysesContext {
    const context = inject(ProjectAnalysesKey);

    if (!context) {
        throw new Error('The project analyses are provided by the project frame only.');
    }

    return context;
}
