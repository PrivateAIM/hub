/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { injectStore, usePermissionCheck } from '@authup/client-web-kit';
import type { RealmScope } from '@authup/access';
import { realmScopeMatches } from '@authup/access';
import { PermissionName } from '@privateaim/kit';
import { flushPromises } from '@vue/test-utils';
import type { Ref } from 'vue';
import { defineComponent, h } from 'vue';
import { describe, expect, it } from 'vitest';
import { toCheckRealm, useGlobalManageCheck } from '../../../src/composables';
import { mountClientVueComponent } from '../../utils';

const OWN_REALM = 'own-realm-id';

/**
 * Renders the verdict for a REGISTRY_MANAGE grant of `scope`, answered as authup
 * does. The session is resolved from a token: `setPermissions` installs the
 * name-only view of a server without the check route, which ignores the realm.
 */
function mountCheck(
    scope: `${RealmScope}`,
    check: () => Ref<boolean> = () => useGlobalManageCheck(PermissionName.REGISTRY_MANAGE),
) {
    return mountClientVueComponent(
        defineComponent({
            setup(_props, { expose }) {
                const store = injectStore();

                expose({ store });

                store.accessToken = 'token';

                const allowed = check();

                return () => h('span', allowed.value ? 'allowed' : 'denied');
            },
        }),
        {},
        {
            authup: {
                'POST /token/introspect': () => ({
                    active: true,
                    sub: `catalog-${scope}`,
                    sub_kind: 'user',
                    name: scope,
                    realm_id: OWN_REALM,
                    realm_name: 'own',
                    scope: 'global',
                    exp: Math.floor(Date.now() / 1000) + 3600,
                    permissions: [{ name: PermissionName.REGISTRY_MANAGE, realm_scope: scope }],
                }),
                'POST /authorization/check': ({ body }: { body?: any }) => {
                    const asked = Array.isArray(body.targetRealms) ? body.targetRealms : [OWN_REALM, null];
                    const targetRealms = asked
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

        await wrapper.vm.store.resolve();
        await flushPromises();

        // Held by name in every case, so only the realm decides.
        expect(wrapper.vm.store.status).toBe('authenticated');

        expect(wrapper.text()).toBe(expected);
    });
});

describe('composables/toCheckRealm', () => {
    it.each([
        ['any', undefined, 'allowed'],
        ['ownOrNull', undefined, 'denied'],
        ['own', undefined, 'denied'],
        ['own', OWN_REALM, 'allowed'],
        ['ownOrNull', null, 'allowed'],
        ['own', null, 'denied'],
    ] as const)('should answer scope %s on a record of realm %s with %s', async (scope, realmId, expected) => {
        const { wrapper } = mountCheck(scope, () => usePermissionCheck(() => ({
            name: PermissionName.REGISTRY_MANAGE,
            realm: toCheckRealm(realmId),
        })));

        await wrapper.vm.store.resolve();
        await flushPromises();

        expect(wrapper.text()).toBe(expected);
    });
});
