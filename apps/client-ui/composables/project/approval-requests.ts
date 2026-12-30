/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { createEntitySocket } from '@privateaim/client-vue';
import { DomainEventSubscriptionName } from '@privateaim/core-kit';
import { buildDomainEventFullName } from '@privateaim/kit';
import { useDebounceFn } from '@vueuse/core';
import {
    computed,
    onMounted, 
    onScopeDispose, 
    ref, 
    watch, 
} from 'vue';
import { useEntityCounts } from '../entity/counts';
import type { ApprovalDecision, ApprovalRequests, ApprovalRequestsOptions } from './types';

/**
 * How many requests ask the nodes of a realm for a decision, kept live. The
 * requests are the analysis or the project assignments of these nodes.
 */
export function useApprovalRequests<K extends string>(options: ApprovalRequestsOptions<K>) : ApprovalRequests<K> {
    const {
        enabled, 
        inType, 
        type, 
    } = options;

    // An undefined filter value is dropped, which would count every realm.
    const getRealmId = () => options.realmId() ?? null;

    const { counts, load: count } = useEntityCounts<K>({
        queries: () => options.queries(getRealmId()),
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

    // A running execution reports its progress on the same event: only
    // another decision is news.
    const decisions = new Map<string, ApprovalDecision['approvalStatus']>();

    // the verdict of the permission check may follow
    onMounted(() => watch([enabled, getRealmId], () => {
        // decisions made while nobody listened were missed
        decisions.clear();

        return load();
    }, { immediate: true }));

    const buildEventName = (realmId: string | undefined, name: DomainEventSubscriptionName) => buildDomainEventFullName(
        realmId ? inType : type,
        name,
    );

    createEntitySocket({
        type,
        enabled,
        // the realm that is counted, not the managed one
        realmId: computed(() => options.realmId()),
        // the global namespace carries the events of every realm
        processEvent: (event) => event.data.nodeRealmId === options.realmId(),
        buildSubscribeEventName: (realmId) => buildEventName(realmId, DomainEventSubscriptionName.SUBSCRIBE),
        buildUnsubscribeEventName: (realmId) => buildEventName(realmId, DomainEventSubscriptionName.UNSUBSCRIBE),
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

    const settle = ({ id, approvalStatus }: ApprovalDecision) => {
        decisions.set(id, approvalStatus);
        refresh.cancel();

        return load();
    };

    return {
        counts,
        load,
        revision,
        settle,
    };
}
