/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { RealmScope } from '@authup/access';
import type { PermissionName } from '@privateaim/kit';
import type { ActorContext } from '@privateaim/server-kit';

export type PermissionActorOptions = {
    realm: NonNullable<ActorContext['realm']>;
    identity?: ActorContext['identity'];
    permissions?: string[];
};

export type GrantActorOptions = {
    realmId: string;
    grants: Partial<Record<`${PermissionName}`, `${RealmScope}`>>;
};
