/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { injectStore } from '@authup/client-web-kit';
import { Navigation } from '../config/layout';
import { useNavigationItems } from './navigation-items';

/**
 * The top navigation the header renders on wide screens and the navigation
 * drawer on small ones, filtered by the session's permissions. `registryId`
 * is the id its `<VCNavItems registry>` publishes under.
 */
export function useTopNavigation(registryId: string) {
    const store = injectStore();
    const navigation = new Navigation(store);

    return useNavigationItems({
        key: `flame:navigation:${registryId}`,
        resolve: () => navigation.getTopItems(),
        watch: [
            () => store.status,
            () => store.userId,
            () => store.realmManagement,
            () => store.permissionRevision,
        ],
    });
}
