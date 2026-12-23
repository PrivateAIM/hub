/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { Ref } from 'vue';
import { useRecordPermissionCheck } from './record-permission-check';

/**
 * No realm carries this id and authup never resolves a target realm, so only
 * a grant of `realm_scope: any` reaches it.
 */
const UNOWNED_REALM_ID = '00000000-0000-0000-0000-000000000000';

/**
 * Whether a grant of `name` reaches every realm, as the server requires for
 * managing a global catalog (registries, master images). `realmId: null` would
 * not do: `realm_scope: ownOrNull` reaches it too.
 */
export function useGlobalManageCheck(name: string) : Ref<boolean> {
    return useRecordPermissionCheck(() => ({ name, realmId: UNOWNED_REALM_ID }));
}
