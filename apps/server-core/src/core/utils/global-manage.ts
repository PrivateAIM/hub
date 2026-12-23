/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { hasUnboundedReach } from '@authup/access';
import { PermissionDeniedError } from '@privateaim/errors';
import type { PermissionName } from '@privateaim/kit';
import type { ActorContext } from '@privateaim/server-kit';

/**
 * Gate for managing a global catalog (registries, master images and their
 * groups). Its rows belong to no realm, so a write affects every realm and
 * the grant must reach every realm (`realm_scope: any`, no policy depending on
 * the record).
 *
 * `preEvaluate` alone ignores `realm_scope`, and matching `realm: null` still
 * admits `ownOrNull`, the scope authup's `realm_admin` holds every global
 * permission at.
 */
export async function assertGlobalManage(actor: ActorContext, name: `${PermissionName}`): Promise<void> {
    await actor.permissionEvaluator.preEvaluate({ name });

    if (!await hasUnboundedReach(actor.permissionEvaluator, name)) {
        throw new PermissionDeniedError();
    }
}
