/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { injectStore } from '@authup/client-web-kit';
import { Navigation } from '../../config/layout';

/**
 * The top navigation the header renders on wide screens and the navigation
 * drawer on small ones, filtered by the session's permissions: the `:data`
 * and `:watch` of its `<VCNavItems>`.
 */
export function useTopNavigation() {
    const store = injectStore();
    const navigation = new Navigation(store);

    return {
        data: () => navigation.getTopItems(),
        // the resolver reads the session after its first `await`, where
        // `<VCNavItems>` tracks nothing
        watch: [
            () => store.status,
            () => store.userId,
            () => store.realmManagement,
            () => store.permissionRevision,
        ],
    };
}
