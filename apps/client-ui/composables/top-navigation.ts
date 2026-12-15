/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { injectStore } from '@authup/client-web-kit';
import { Navigation } from '../config/layout';

/**
 * The top navigation the header renders on wide screens and the navigation
 * drawer on small ones.
 *
 * The items are permission-filtered by an async resolver whose session reads
 * happen after an `await`, so the explicit watch list re-runs it on every
 * session transition (login/logout, identity change, realm switch).
 */
export function useTopNavigation() {
    const store = injectStore();
    const navigation = new Navigation(store);

    return {
        items: () => navigation.getTopItems(),
        watch: [
            () => store.status,
            () => store.userId,
            () => store.realmManagement,
            () => store.permissionRevision,
        ],
    };
}
