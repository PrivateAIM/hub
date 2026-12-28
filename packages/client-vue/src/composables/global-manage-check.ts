/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { usePermissionCheck } from '@authup/client-web-kit';
import type { Ref } from 'vue';

/**
 * No realm carries this id and authup never resolves a target realm, so only
 * a grant of `realm_scope: any` reaches it.
 */
const UNOWNED_REALM_ID = '00000000-0000-0000-0000-000000000000';

/**
 * The realm to check a record by. A record that shows no `realmId` (a policy
 * may withhold it) has an unknown realm, so only a grant reaching every realm
 * passes; `usePermissionCheck` would read `undefined` as no record at all and
 * ask for the bare name. `null` is a record of no realm and stays.
 */
export function toCheckRealm(realmId: string | null | undefined) : string | null {
    return typeof realmId === 'undefined' ? UNOWNED_REALM_ID : realmId;
}

/**
 * Whether a grant of `name` reaches every realm, as the server requires for
 * managing a global catalog (registries, master images). `realm: null` would
 * not do: `realm_scope: ownOrNull` reaches it too.
 */
export function useGlobalManageCheck(name: string) : Ref<boolean> {
    return usePermissionCheck({ name, realm: UNOWNED_REALM_ID });
}
