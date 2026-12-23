/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { injectStore } from '@authup/client-web-kit';
import type { RealmScope } from '@authup/access';
import { realmScopeMatches } from '@authup/access';
import { PermissionName } from '@privateaim/kit';
import { flushPromises } from '@vue/test-utils';
import { defineComponent, h } from 'vue';
import { describe, expect, it } from 'vitest';
import { useGlobalManageCheck } from '../../../src/composables';
import { mountClientVueComponent } from '../../utils';

const OWN_REALM = 'own-realm-id';

/** Renders the verdict for a REGISTRY_MANAGE grant of `scope`, answered as authup does. */
function mountCheck(scope: `${RealmScope}`) {
    return mountClientVueComponent(
        defineComponent({
            setup() {
                const store = injectStore();

                store.setUser({
                    id: `catalog-${scope}`,
                    name: scope,
                    displayName: scope,
                    email: null,
                });
                store.realm = { id: OWN_REALM, name: 'own' };
                store.permissionEvaluator.setPermissions([{ name: PermissionName.REGISTRY_MANAGE }]);

                const allowed = useGlobalManageCheck(PermissionName.REGISTRY_MANAGE);

                return () => h('span', allowed.value ? 'allowed' : 'denied');
            },
        }),
        {},
        {
            authup: {
                'POST /authorization/check': ({ body }: { body?: any }) => {
                    const targetRealms = body.targetRealms
                        .filter((realmId: string | null) => realmScopeMatches(scope, realmId, OWN_REALM));

                    return targetRealms.length > 0 ? [{ name: PermissionName.REGISTRY_MANAGE, targetRealms }] : [];
                },
            },
        },
    );
}

describe('composables/useGlobalManageCheck', () => {
    it.each([
        ['any', 'allowed'],
        ['ownOrNull', 'denied'],
        ['own', 'denied'],
    ] as const)('should answer a grant of realm scope %s with %s', async (scope, expected) => {
        const { wrapper } = mountCheck(scope);

        await flushPromises();

        expect(wrapper.text()).toBe(expected);
    });
});
