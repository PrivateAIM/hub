/*
 * Copyright (c) 2023-2024.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { buildDomainEventFullName } from '@privateaim/kit';
import { EntityDefaultEventName } from '@authup/core-kit';
import type {
    DomainTypeMap,
} from '@privateaim/core-kit';
import {
    DomainEventSubscriptionName,
    DomainType,
    buildDomainChannelName,
    buildDomainNamespaceName,
} from '@privateaim/core-kit';
import type {
    EventTarget,
    STCEventHandler,
    STCEventRecord,
} from '@privateaim/core-realtime-kit';
import {
    computed,
    isRef,
    onMounted,
    onUnmounted,
    unref,
    watch,
} from 'vue';
import type { MaybeRef } from 'vue';
import { injectStore, storeToRefs } from '@authup/client-web-kit';
import type { EntitySocket, EntitySocketContext, EntitySocketSubscription } from './types';
import type { SocketClient } from '../socket';
import { injectSocketManager, isSocketManagerUsable } from '../socket';

/**
 * Realm-less catalogs: their events are published to the global namespace only.
 */
const GLOBAL_NAMESPACE_TYPES: string[] = [
    DomainType.MASTER_IMAGE,
    DomainType.MASTER_IMAGE_GROUP,
    DomainType.REGISTRY,
    DomainType.REGISTRY_PROJECT,
];

/** How often a subscribe is sent again after a lost connection. */
const MAX_RETRIES = 4;

/**
 * The namespace to connect to: the global one (`undefined`) for a realm-less
 * catalog, else the requested realm, else the current management realm. The
 * global namespace needs a grant reaching every realm, and a list's realm ref
 * is often empty, meaning "current".
 */
export function resolveEntitySocketRealmId(
    type: string,
    realmId: MaybeRef<string | undefined>,
    managementRealmId: string | undefined,
): string | undefined {
    if (GLOBAL_NAMESPACE_TYPES.includes(type)) {
        return undefined;
    }

    return unref(realmId) || managementRealmId;
}

export function createEntitySocket<
    TYPE extends keyof DomainTypeMap,
    RECORD extends DomainTypeMap[TYPE],
>(
    ctx: EntitySocketContext<TYPE, RECORD>,
) : EntitySocket {
    if (!isSocketManagerUsable()) {
        return {
            subscribe() {

            },
            unsubscribe() {

            },
        };
    }

    const socketManager = injectSocketManager();
    const store = injectStore();
    const storeRefs = storeToRefs(store);

    const realmId = computed(() => resolveEntitySocketRealmId(ctx.type, ctx.realmId, storeRefs.realmManagementId.value));

    const targetId = computed(() => (isRef(ctx.targetId) ? ctx.targetId.value : ctx.targetId));

    const lockId = computed(() => (isRef(ctx.lockId) ? ctx.lockId.value : ctx.lockId));

    const processEvent = (event: STCEventRecord<TYPE, RECORD>) : boolean => {
        if (
            ctx.processEvent &&
            !ctx.processEvent(event, realmId.value)
        ) {
            return false;
        }

        const channelName = ctx.buildChannelName ?
            ctx.buildChannelName(targetId.value) :
            buildDomainChannelName(ctx.type, targetId.value);

        if (event.meta.roomName !== channelName) {
            return false;
        }

        if (ctx.target) {
            if (!targetId.value || !event.meta.refId || (targetId.value !== event.meta.refId)) {
                return false;
            }
        }

        if (event.meta.refId) {
            return event.meta.refId !== lockId.value;
        }

        return true;
    };

    const handleCreated : STCEventHandler<TYPE, RECORD> = (
        event,
    ) => {
        if (!processEvent(event)) {
            return;
        }

        if (ctx.onCreated) {
            ctx.onCreated(event.data as RECORD);
        }
    };

    const handleUpdated : STCEventHandler<TYPE, RECORD> = (
        event,
    ) => {
        if (!processEvent(event)) {
            return;
        }

        if (ctx.onUpdated) {
            ctx.onUpdated(event.data as RECORD);
        }
    };
    const handleDeleted : STCEventHandler<TYPE, RECORD> = (
        event,
    ) => {
        if (!processEvent(event)) {
            return;
        }

        if (ctx.onDeleted) {
            ctx.onDeleted(event.data as RECORD);
        }
    };

    const listeners = [
        {
            name: EntityDefaultEventName.CREATED, 
            enabled: !!ctx.onCreated, 
            handler: handleCreated, 
        },
        {
            name: EntityDefaultEventName.UPDATED, 
            enabled: !!ctx.onUpdated, 
            handler: handleUpdated, 
        },
        {
            name: EntityDefaultEventName.DELETED, 
            enabled: !!ctx.onDeleted, 
            handler: handleDeleted, 
        },
    ].filter((el) => el.enabled);

    const isEnabled = computed(() => unref(ctx.enabled) ?? true);

    let isUnmounted = false;

    // The one wanted. What it subscribed to stays with it: the realm or the
    // record can change meanwhile, and it must leave what it joined.
    let active : EntitySocketSubscription | undefined;

    const buildEventName = (name: DomainEventSubscriptionName, subscription: EntitySocketSubscription) => {
        const build = name === DomainEventSubscriptionName.SUBSCRIBE ?
            ctx.buildSubscribeEventName :
            ctx.buildUnsubscribeEventName;

        return build ? build(subscription.realmId) : buildDomainEventFullName(ctx.type, name);
    };

    /**
     * Resolves with whether the server took the subscription, once it says so.
     * A connection lost meanwhile takes the answer with it.
     */
    const requestSubscription = async (socket: SocketClient, subscription: EntitySocketSubscription) => {
        const event = buildEventName(DomainEventSubscriptionName.SUBSCRIBE, subscription);

        for (let retries = 0; active === subscription || retries === 0; retries++) {
            try {
                // the server answers with the error of a refusal, or nothing
                const error = await socket.emitWithAck<any>(event, subscription.targetId);

                return !error;
            } catch (e) {
                if (retries >= MAX_RETRIES) {
                    throw e;
                }

                await new Promise((resolve) => {
                    setTimeout(resolve, 0);
                });
            }
        }

        return false;
    };

    // No answer to wait for: the server acknowledges a subscribe only.
    const endSubscription = (socket: SocketClient, subscription: EntitySocketSubscription) => {
        socket.emit<any>(
            buildEventName(DomainEventSubscriptionName.UNSUBSCRIBE, subscription),
            subscription.targetId,
        );
    };

    const join = async () => {
        if (isUnmounted || !isEnabled.value || (ctx.target && !targetId.value) || active) {
            return;
        }

        const subscription : EntitySocketSubscription = {
            realmId: realmId.value,
            targetId: targetId.value as EventTarget,
        };

        active = subscription;

        try {
            const socket = await socketManager.connect(buildDomainNamespaceName(subscription.realmId));

            if (active !== subscription) {
                return;
            }

            subscription.socket = socket;

            for (const { name, handler } of listeners) {
                socket.on<any>(buildDomainEventFullName(ctx.type, name), handler);
            }

            if (!await requestSubscription(socket, subscription)) {
                return;
            }

            // The server counts the subscriptions per room and connection, so
            // one may only be ended that it has: else another component loses
            // its own.
            if (active === subscription) {
                subscription.socketId = socket.id;
            } else {
                endSubscription(socket, subscription);
            }
        } catch (e) {
            if (active === subscription) {
                leave();
            }

            throw e;
        }
    };

    const leave = () => {
        if (!active) {
            return;
        }

        const subscription = active;
        const { socket, socketId } = subscription;

        // `join` ends it if the server has yet to answer
        active = undefined;

        if (!socket) {
            return;
        }

        for (const { name, handler } of listeners) {
            socket.off<any>(buildDomainEventFullName(ctx.type, name), handler);
        }

        // with its connection the server dropped the subscription, too
        if (socketId && socket.connected && socket.id === socketId) {
            endSubscription(socket, subscription);
        }
    };

    // Realtime is optional: a refused or lost connection must not reject, as
    // Vue hands a lifecycle hook's rejection to the error boundary, which
    // replaces the whole page.
    const guard = (fn: () => Promise<void> | void) => async () => {
        try {
            await fn();
        } catch (e) {
            console.warn(`Realtime updates for ${ctx.type} are not available.`, e);
        }
    };

    const subscribe = guard(join);
    const unsubscribe = guard(leave);

    let isMounted : boolean = false;

    onMounted(() => {
        isMounted = true;

        return subscribe();
    });
    onUnmounted(() => {
        isMounted = false;
        isUnmounted = true;

        return unsubscribe();
    });

    watch([targetId, realmId, isEnabled], () => {
        if (isMounted) {
            Promise.resolve().then(() => unsubscribe())
                .then(() => subscribe());
        }
    });

    return {
        subscribe,
        unsubscribe,
    };
}
