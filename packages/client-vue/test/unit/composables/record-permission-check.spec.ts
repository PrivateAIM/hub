/*
 * Copyright (c) 2026.
 *  Author Peter Placzek (tada5hi)
 *  For the full copyright and license information,
 *  view the LICENSE file that was distributed with this source code.
 */

import { injectStore } from '@authup/client-web-kit';
import type { FakeHandler } from '@authup/core-http-kit/testing';
import { PermissionName } from '@privateaim/kit';
import { flushPromises } from '@vue/test-utils';
import { defineComponent, h } from 'vue';
import { describe, expect, it } from 'vitest';
import { useRecordPermissionCheck } from '../../../src/composables';
import { mountClientVueComponent } from '../../utils';

const OWN_REALM = 'own-realm-id';
const FOREIGN_REALM = 'foreign-realm-id';

let users = 0;

/**
 * Renders the verdict for a record of `realmId`, for a user of `OWN_REALM`
 * holding ANALYSIS_UPDATE by name: the session's verdicts say yes to the
 * name, so only the realm decides. Each mount is a new user, since the
 * foreign-realm verdicts are memoized per user and realm.
 */
function mountCheck(realmId: string | null, check?: FakeHandler) {
    users += 1;

    const userId = `user-${users}`;

    return mountClientVueComponent(
        defineComponent({
            setup(_props, { expose }) {
                const store = injectStore();

                expose({ store });

                store.setUser({
                    id: userId,
                    name: userId,
                    displayName: userId,
                    email: null,
                });
                store.realm = { id: OWN_REALM, name: 'own' };
                store.permissionEvaluator.setPermissions([{ name: PermissionName.ANALYSIS_UPDATE }]);

                const allowed = useRecordPermissionCheck(() => ({
                    name: PermissionName.ANALYSIS_UPDATE,
                    realmId,
                }));

                return () => h('span', allowed.value ? 'allowed' : 'denied');
            },
        }),
        {},
        check ? { authup: { 'POST /authorization/check': check } } : {},
    );
}

describe('composables/useRecordPermissionCheck', () => {
    it('should decide a record of the own realm with the session verdicts', async () => {
        const { wrapper, authupClient } = mountCheck(OWN_REALM);

        await flushPromises();

        expect(wrapper.text()).toBe('allowed');
        expect(authupClient.requests.filter((req) => req.url.includes('authorization/check'))).toHaveLength(0);
    });

    it('should decide a record of no realm with the session verdicts', async () => {
        const { wrapper } = mountCheck(null);

        await flushPromises();

        expect(wrapper.text()).toBe('allowed');
    });

    it('should allow a record of another realm the grant reaches', async () => {
        const { wrapper, authupClient } = mountCheck(FOREIGN_REALM, () => [
            { name: PermissionName.ANALYSIS_UPDATE, targetRealms: [FOREIGN_REALM] },
        ]);

        await flushPromises();

        expect(wrapper.text()).toBe('allowed');

        const [request] = authupClient.requests.filter((req) => req.url.includes('authorization/check'));

        expect(request.body).toMatchObject({ targetRealms: [FOREIGN_REALM] });
    });

    it('should deny a record of another realm the grant does not reach, though the name is held', async () => {
        const { wrapper } = mountCheck(FOREIGN_REALM, () => []);

        await flushPromises();

        expect(wrapper.text()).toBe('denied');
    });

    it('should ask again when the permissions of the session change', async () => {
        let held = false;

        const { wrapper } = mountCheck(FOREIGN_REALM, () => (held ?
            [{ name: PermissionName.ANALYSIS_UPDATE, targetRealms: [FOREIGN_REALM] }] :
            []));

        await flushPromises();
        expect(wrapper.text()).toBe('denied');

        held = true;
        wrapper.vm.store.permissionRevision += 1;

        await flushPromises();
        expect(wrapper.text()).toBe('allowed');
    });

    it('should deny a record of another realm when the check fails', async () => {
        const { wrapper } = mountCheck(FOREIGN_REALM, () => {
            throw new Error('unavailable');
        });

        await flushPromises();

        expect(wrapper.text()).toBe('denied');
    });
});
