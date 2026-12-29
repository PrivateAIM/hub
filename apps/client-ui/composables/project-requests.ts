/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { createEntitySocket, injectCoreHTTPClient } from '@privateaim/client-vue';
import type { AnalysisNode } from '@privateaim/core-kit';
import {
    AnalysisNodeApprovalStatus,
    DomainEventSubscriptionName,
    DomainSubType,
    DomainType,
} from '@privateaim/core-kit';
import { buildDomainEventFullName } from '@privateaim/kit';
import { and, eq } from '@rapiq/core';
import { useDebounceFn } from '@vueuse/core';
import type { InjectionKey } from 'vue';
import {
    computed,
    inject,
    onMounted,
    onScopeDispose,
    provide,
    ref,
    watch,
} from 'vue';
import { useEntityCounts } from './entity-counts';
import type { EntityCountQuery, ProjectRequests, ProjectRequestsOptions } from './types';

const ProjectRequestsKey: InjectionKey<ProjectRequests> = Symbol('ProjectRequests');

/**
 * How many analyses of a project ask the nodes of a realm for a decision, by
 * decision, kept live.
 */
export function useProjectRequests(options: ProjectRequestsOptions) : ProjectRequests {
    const { enabled, projectId } = options;
    const api = injectCoreHTTPClient();

    // An undefined filter value is dropped, which would count every realm.
    const getRealmId = () => options.realmId() ?? null;

    const countStatus = (status: AnalysisNodeApprovalStatus | null) : EntityCountQuery => (page) => api.analysisNode.getMany({
        fields: ['id'],
        filters: and(
            eq('analysis.projectId', projectId),
            eq('nodeRealmId', getRealmId()),
            eq('approvalStatus', status),
        ),
        ...page,
    });

    const { counts, load: count } = useEntityCounts({
        queries: () => ({
            pending: countStatus(null),
            approved: countStatus(AnalysisNodeApprovalStatus.APPROVED),
            rejected: countStatus(AnalysisNodeApprovalStatus.REJECTED),
        }),
        scope: () => getRealmId() ?? '',
        onError: options.onError,
    });

    const load = async () => {
        if (enabled.value) {
            await count();
        }
    };

    const revision = ref(0);

    const refresh = useDebounceFn(() => {
        revision.value++;

        return load();
    }, 1_000, { maxWait: 5_000 });

    onScopeDispose(() => refresh.cancel());
    // the verdict of the permission check may follow
    onMounted(() => watch(enabled, load, { immediate: true }));

    // A running execution reports its progress on the same event: only
    // another decision is news.
    const decisions = new Map<string, AnalysisNode['approvalStatus'] | undefined>();

    createEntitySocket({
        type: DomainType.ANALYSIS_NODE,
        enabled,
        // the realm that is counted, not the managed one
        realmId: computed(() => options.realmId()),
        // the event names no project
        processEvent: (event) => event.data.nodeRealmId === options.realmId(),
        buildSubscribeEventName: (realmId) => buildDomainEventFullName(
            realmId ? DomainSubType.ANALYSIS_NODE_IN : DomainType.ANALYSIS_NODE,
            DomainEventSubscriptionName.SUBSCRIBE,
        ),
        buildUnsubscribeEventName: (realmId) => buildDomainEventFullName(
            realmId ? DomainSubType.ANALYSIS_NODE_IN : DomainType.ANALYSIS_NODE,
            DomainEventSubscriptionName.UNSUBSCRIBE,
        ),
        onCreated: refresh,
        onUpdated: ({ id, approvalStatus }) => {
            if (!id || decisions.get(id) === approvalStatus) {
                return;
            }

            decisions.set(id, approvalStatus);
            refresh();
        },
        onDeleted: refresh,
    });

    return {
        counts,
        load,
        revision,
    };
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
