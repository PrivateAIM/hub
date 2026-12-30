/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { createEntitySocket, injectCoreHTTPClient } from '@privateaim/client-vue';
import {
    DomainEventSubscriptionName,
    DomainSubType,
    DomainType,
    ProjectNodeApprovalStatus,
} from '@privateaim/core-kit';
import { buildDomainEventFullName } from '@privateaim/kit';
import { and, eq } from '@rapiq/core';
import { useDebounceFn } from '@vueuse/core';
import type { InjectionKey } from 'vue';
import {
    inject,
    onScopeDispose,
    provide,
    ref,
    watch,
} from 'vue';
import { useEntityCountDemand, useEntityCounts } from '../../entity-counts';
import type { 
    ProjectNodes, 
    ProjectNodesContext, 
    ProjectNodesCountKey, 
    ProjectNodesOptions, 
} from './types';

const ProjectNodesKey: InjectionKey<ProjectNodesContext> = Symbol('ProjectNodes');

/** How many nodes a project has and how many approved it, kept live. */
export function useProjectNodes(options: ProjectNodesOptions) : ProjectNodes {
    const { projectId } = options;
    const api = injectCoreHTTPClient();

    const { demand, isDemanded } = useEntityCountDemand(() => load());

    const { counts, load } = useEntityCounts<ProjectNodesCountKey>({
        queries: () => ({
            nodes: (page) => api.projectNode.getMany({
                fields: ['id'],
                filters: { projectId },
                ...page,
            }),
            ...(isDemanded() ? {
                approved: (page) => api.projectNode.getMany({
                    fields: ['id'],
                    filters: and(
                        eq('projectId', projectId),
                        eq('approvalStatus', ProjectNodeApprovalStatus.APPROVED),
                    ),
                    ...page,
                }),
            } : {}),
        }),
        onError: options.onError,
    });

    const revision = ref(0);

    const refresh = useDebounceFn(() => {
        revision.value++;

        return load();
    }, 1_000, { maxWait: 5_000 });

    onScopeDispose(() => refresh.cancel());

    const refreshNow = () => {
        // it covers what waits already
        refresh.cancel();
        revision.value++;

        return load();
    };

    // The project's realm follows the nodes it asked, any other realm the
    // requests to its own nodes: each needs a permission of its own.
    const buildEventName = (name: DomainEventSubscriptionName) => (realmId?: string) => {
        if (!realmId) {
            return buildDomainEventFullName(DomainType.PROJECT_NODE, name);
        }

        return buildDomainEventFullName(
            options.owner() ? DomainSubType.PROJECT_NODE_OUT : DomainSubType.PROJECT_NODE_IN,
            name,
        );
    };

    createEntitySocket({
        type: DomainType.PROJECT_NODE,
        processEvent: (event) => event.data.projectId === projectId,
        buildSubscribeEventName: buildEventName(DomainEventSubscriptionName.SUBSCRIBE),
        buildUnsubscribeEventName: buildEventName(DomainEventSubscriptionName.UNSUBSCRIBE),
        onCreated: refresh,
        onUpdated: refresh,
        onDeleted: refresh,
    });

    watch(() => options.stored?.(), (_value, previous) => {
        // the first value is the project being read
        if (typeof previous === 'number') {
            refresh();
        }
    });

    return {
        counts,
        demandApproved: demand,
        load,
        refresh,
        refreshNow,
        revision,
    };
}

/** Share the nodes of the project frame with the pages below it. */
export function provideProjectNodes(context: ProjectNodesContext) {
    provide(ProjectNodesKey, context);
}

export function injectProjectNodes() : ProjectNodesContext {
    const context = inject(ProjectNodesKey);

    if (!context) {
        throw new Error('The project nodes are provided by the project frame only.');
    }

    return context;
}
