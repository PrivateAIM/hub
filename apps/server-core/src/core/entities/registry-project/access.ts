/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { evaluateRecord, hasUnboundedReach, reachesRecordOneOf } from '@authup/access';
import type { RegistryProject } from '@privateaim/core-kit';
import { PermissionName } from '@privateaim/kit';
import type { ActorContext } from '@privateaim/server-kit';
import { assertGlobalManage } from '../../utils/global-manage.ts';
import { REGISTRY_PROJECT_SECRET_READ_PERMISSIONS } from './constants.ts';

/**
 * A project of no realm (incoming, outgoing, master images) is shared by
 * every realm, so managing it needs a grant reaching every realm.
 */
export async function assertRegistryProjectManage(entity: RegistryProject, actor: ActorContext): Promise<void> {
    if ((entity.realmId ?? null) === null) {
        await assertGlobalManage(actor, PermissionName.REGISTRY_PROJECT_MANAGE);

        return;
    }

    await evaluateRecord(actor.permissionEvaluator, {
        name: PermissionName.REGISTRY_PROJECT_MANAGE,
        realm: entity.realmId,
        data: { attributes: entity },
    });
}

/**
 * Whether a grant reveals the secret of this project, by its realm and against
 * the row: not just whether one is held, or an `own` grant would reveal the
 * secrets of every realm the caller can read. A project of no realm is shared
 * by every realm, so its secret needs a grant reaching every realm. Only a
 * permission denial reads as `false`; any other failure propagates.
 */
export async function reachesRegistryProjectSecret(entity: RegistryProject, actor: ActorContext): Promise<boolean> {
    if (typeof entity.realmId === 'undefined') {
        return false;
    }

    if (entity.realmId === null) {
        return hasUnboundedReach(actor.permissionEvaluator, REGISTRY_PROJECT_SECRET_READ_PERMISSIONS);
    }

    return reachesRecordOneOf(actor.permissionEvaluator, {
        name: REGISTRY_PROJECT_SECRET_READ_PERMISSIONS,
        realm: entity.realmId,
        data: { attributes: entity },
    });
}
