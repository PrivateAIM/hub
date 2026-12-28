/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { randomUUID } from 'node:crypto';
import { createAuthorizationEvaluator } from '@authup/access';
import { PermissionName } from '@privateaim/kit';
import type { ActorContext } from '@privateaim/server-kit';
import type { GrantActorOptions } from './types.ts';

/**
 * Build a user on authup's own evaluator, holding each permission at its own
 * realm scope. `createScopedActor` holds every permission at one scope, so it
 * cannot tell which permission a decision used.
 */
export async function createGrantActor({ realmId, grants }: GrantActorOptions): Promise<ActorContext> {
    const identity = {
        id: randomUUID(),
        type: 'user' as const,
        realmId,
        realmName: realmId,
    };

    return {
        identity,
        realm: { id: realmId, name: realmId },
        permissionEvaluator: await createAuthorizationEvaluator({
            catalog: {
                permissions: Object.values(PermissionName).map((name) => ({
                    name,
                    realmId: null,
                    clientId: null,
                    decisionStrategy: null,
                    policies: ['binding'],
                })),
                policies: { binding: { type: 'permissionBinding' } },
            },
            identity,
            grants: Object.entries(grants).map(([name, scope]) => ({ name, realm_scope: scope })),
        }),
    };
}
