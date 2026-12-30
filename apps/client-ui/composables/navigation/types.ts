/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { NavigationItem } from '@vuecs/navigation';
import type { WatchSource } from 'vue';

export type BreadcrumbCrumb = {
    label: string,
    url: string,
    icon?: string
};

export type SectionBreadcrumbContext = {
    /**
     * Optional ancestor above the section — `Admin` for the admin console.
     * Omitted for a top-level section such as `Projects`.
     */
    root?: BreadcrumbCrumb,
    /** The section itself, e.g. `Clients` -> `/admin/clients`. */
    section: BreadcrumbCrumb,
    /**
     * Extra leaf crumbs, each shown only on its own route, e.g.
     * `[{ url: '/projects/in', label: 'Incoming' }]`. Only the crumb whose
     * url matches the current path is appended.
     */
    children?: {
        url: string, 
        label: string, 
        icon?: string 
    }[]
};

export type NavigationItemsContext = {
    /** Identity of the navigation in the hydration payload. */
    key: string,
    resolve: () => Promise<NavigationItem[]>,
    /** Sources that change what `resolve` answers. */
    watch: WatchSource[],
};
