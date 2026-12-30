/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { injectStore, storeToRefs, usePermissionCheck } from '@authup/client-web-kit';
import { toCheckRealm } from '@privateaim/client-vue';
import type { Project } from '@privateaim/core-kit';
import { PermissionName } from '@privateaim/kit';
import type { ComputedRef } from 'vue';
import { computed } from 'vue';

/**
 * Whether the user may change a project and its nodes: a member of its realm
 * with the permission. The check needs the realm at setup, and it shifts the
 * generated ids (so the hydration) of everything below: call it in a small
 * component that gets the project as a prop, never in a page with a list.
 */
export function useProjectManageCheck(project: () => Pick<Project, 'realmId'>) : ComputedRef<boolean> {
    const { realmId } = storeToRefs(injectStore());

    const canUpdate = usePermissionCheck(() => ({
        name: PermissionName.PROJECT_UPDATE,
        realm: toCheckRealm(project().realmId),
    }));

    return computed(() => project().realmId === realmId.value && canUpdate.value);
}
