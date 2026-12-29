/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { EntityDefaultEventName } from '@authup/core-kit';
import { ClientManager } from '@authup/core-realtime-kit';
import type { DomainType } from '@privateaim/core-kit';
import { buildDomainChannelName, buildDomainNamespaceName } from '@privateaim/core-kit';
import { buildDomainEventFullName } from '@privateaim/kit';

// Hands out real, never-connected sockets; acks resolve at once.
export class OfflineClientManager extends ClientManager {
    override async connect(namespace?: string) {
        const socket = this.inject(namespace);

        socket.emitWithAck = async () => undefined;

        return socket;
    }
}

/** Deliver the events of a realm, as the server would. */
export function createEventEmitter(manager: ClientManager) {
    return (
        type: `${DomainType}`,
        event: `${EntityDefaultEventName}`,
        data: { id: string, [key: string]: unknown },
        /** To whoever follows this one record, instead of the followers of the type. */
        target = false,
        realmId = 'r1',
    ) => {
        const listeners = manager
            .inject(buildDomainNamespaceName(realmId))
            .listeners(buildDomainEventFullName(type, event));

        for (const listener of listeners) {
            listener({
                data,
                meta: {
                    event,
                    refType: type,
                    refId: data.id,
                    roomName: buildDomainChannelName(type, target ? data.id : undefined),
                },
            });
        }
    };
}
