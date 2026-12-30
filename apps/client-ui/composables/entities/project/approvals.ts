/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { ProjectApprovalState } from '@privateaim/client-vue';
import { buildProjectApprovalCondition, createEntitySocket, injectCoreHTTPClient } from '@privateaim/client-vue';
import { DomainEventSubscriptionName, DomainSubType, DomainType } from '@privateaim/core-kit';
import { buildDomainEventFullName } from '@privateaim/kit';
import type { ICondition } from '@rapiq/core';
import { and, eq } from '@rapiq/core';
import { useDebounceFn } from '@vueuse/core';
import {
    computed,
    onMounted,
    onScopeDispose,
    ref,
    watch,
} from 'vue';
import type { ProjectStatsCard } from '../../../components/entities/project/types';
import { useEntityCounts } from '../../entity-counts';
import type { EntityCountQuery } from '../../entity-counts';
import type { ProjectApprovals, ProjectApprovalsCountKey, ProjectApprovalsOptions } from './types';

export const PROJECT_APPROVAL_OPTIONS: {
    value: ProjectApprovalState,
    label: string,
    tone: ProjectStatsCard['tone'],
}[] = [
    {
        value: 'approved',
        label: 'Approved',
        tone: 'success',
    },
    {
        value: 'rejected',
        label: 'Rejected',
        tone: 'error',
    },
    {
        value: 'pending',
        label: 'Pending',
        tone: 'warning',
    },
];

/**
 * How many projects a realm has, in total and by what their nodes decided,
 * kept live. A project without nodes counts in the total only.
 */
export function useProjectApprovals(options: ProjectApprovalsOptions) : ProjectApprovals {
    const api = injectCoreHTTPClient();

    // An undefined filter value is dropped, which would count every realm.
    const getRealmId = () => options.realmId() ?? null;

    const { counts, load } = useEntityCounts<ProjectApprovalsCountKey>({
        queries: () => {
            const ofRealm = eq('realmId', getRealmId());

            const count = (filters: ICondition) : EntityCountQuery => (page) => api.project.getMany({
                fields: ['id'],
                filters,
                ...page,
            });

            const countState = (state: ProjectApprovalState) => count(and(ofRealm, buildProjectApprovalCondition(state)));

            return {
                total: count(ofRealm),
                approved: countState('approved'),
                rejected: countState('rejected'),
                pending: countState('pending'),
            };
        },
        scope: () => getRealmId() ?? '',
        onError: options.onError,
    });

    const refresh = useDebounceFn(load, 1_000, { maxWait: 5_000 });

    const revision = ref(0);

    const refreshRevision = useDebounceFn(() => {
        revision.value++;
    }, 1_000, { maxWait: 5_000 });

    onScopeDispose(() => {
        refresh.cancel();
        refreshRevision.cancel();
    });

    const handleNode = () => {
        void refresh();
        void refreshRevision();
    };

    onMounted(() => watch(getRealmId, load, { immediate: true }));

    const realmId = computed(() => options.realmId());

    createEntitySocket({
        type: DomainType.PROJECT,
        realmId,
        // the global namespace carries the events of every realm
        processEvent: (event) => event.data.realmId === options.realmId(),
        // the list drops a deleted project itself, a new one has no nodes yet
        onCreated: refresh,
        onDeleted: refresh,
    });

    const buildEventName = (name: DomainEventSubscriptionName) => (id?: string) => buildDomainEventFullName(
        id ? DomainSubType.PROJECT_NODE_OUT : DomainType.PROJECT_NODE,
        name,
    );

    createEntitySocket({
        type: DomainType.PROJECT_NODE,
        realmId,
        processEvent: (event) => event.data.projectRealmId === options.realmId(),
        buildSubscribeEventName: buildEventName(DomainEventSubscriptionName.SUBSCRIBE),
        buildUnsubscribeEventName: buildEventName(DomainEventSubscriptionName.UNSUBSCRIBE),
        onCreated: handleNode,
        onUpdated: handleNode,
        onDeleted: handleNode,
    });

    return {
        counts, 
        load, 
        revision, 
    };
}
