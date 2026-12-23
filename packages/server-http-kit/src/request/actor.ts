/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { ActorContext, EntityEventContext } from '@privateaim/server-kit';
import type { IAppEvent } from 'routup';
import { getRequestHeader, getRequestIP } from 'routup';
import { useRequestCapability } from './capability';
import { useRequestIdentity } from './identity';
import { useRequestIdentityRealm } from './identity-realm';
import { useRequestPermissionEvaluator } from './permission';

/**
 * The actor and the request an entity event is attributed to. A capability
 * request has no identity: it acts for the subject of its token.
 *
 * Typed, not a Record<string, any>: @privateaim/server-telemetry-kit reads
 * these keys back BY NAME, so a one-sided rename would silently drop an audit
 * field.
 */
export function buildEntityEventContext(event: IAppEvent): EntityEventContext {
    const context: EntityEventContext = {
        requestPath: event.path,
        requestMethod: event.method || 'GET',
        requestUserAgent: getRequestHeader(event, 'user-agent') ?? '',
        // Follows the app's `trustProxy` (TRUST_PROXY).
        requestIpAddress: getRequestIP(event),
    };

    const identity = useRequestIdentity(event);

    if (identity) {
        context.actorId = identity.id;
        context.actorType = identity.type;
        context.actorName = identity.attributes?.name;

        return context;
    }

    const capability = useRequestCapability(event);

    if (capability) {
        context.actorId = capability.subject.id;
        context.actorType = capability.subject.type;
    }

    return context;
}

export function buildActorContext(event: IAppEvent): ActorContext {
    const identity = useRequestIdentity(event);
    const realm = useRequestIdentityRealm(event);
    const permissionEvaluator = useRequestPermissionEvaluator(event);

    return {
        permissionEvaluator,
        realm,
        identity: identity ?
            {
                id: identity.id,
                type: identity.type,
                realmId: identity.realmId,
                attributes: identity.attributes,
            } :
            undefined,
    };
}
