/*
 * Copyright (c) 2021-2024.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { NavigationItem } from '@vuecs/navigation';
import { PermissionName } from '@privateaim/kit';
import { PermissionName as AuthupPermissionName } from '@authup/core-kit';
import type { NavigationItemMeta } from './types';

export enum LayoutKey {
    NAVIGATION_ID = 'navigationId',

    REQUIRED_LOGGED_IN = 'requireLoggedIn',
    REQUIRED_LOGGED_OUT = 'requireLoggedOut',

    REQUIRED_PERMISSIONS = 'requirePermissions',
}

export enum LayoutNavigationID {
    ADMIN = 'admin',
    DEFAULT = 'default',
}

/**
 * Display labels of the top-level sections. The sidebar resolver matches
 * the active top item by name to pick the admin vs. default sidebar, so
 * the label is the single source of truth shared by both navs.
 */
export enum LayoutTopNavigationName {
    HOME = 'Home',
    ADMIN = 'Admin',
}

/** The pages of the "Admin" section. */
export function isAdminPath(path: string) : boolean {
    return path === '/admin' || path.startsWith('/admin/');
}

/**
 * Registry id under which the header's top `<VCNavItems registry>`
 * publishes its resolved active trail. The sidebar reads this id to derive
 * which items to show — see components/layout/sidebar.vue.
 */
export const LayoutTopNavigationRegistryId = 'top';

/**
 * The same for the top items inside the navigation drawer. A separate id:
 * the header's nav stays mounted (hidden) on small screens, and a second
 * occupant of its id would evict it.
 */
export const LayoutDrawerNavigationRegistryId = 'top-drawer';

/**
 * The top items are url-less section switchers: clicking one selects it
 * (the shared navigation registry republishes the active trail) instead
 * of navigating, which is what drives the sidebar. `activeMatch` keeps
 * the section highlighted — and the sidebar in sync — on a fresh load of
 * an `/admin/*` route, where there is no click to seed the selection.
 */
export const LayoutTopNavigation: NavigationItem<NavigationItemMeta>[] = [
    {
        name: LayoutTopNavigationName.HOME,
        icon: 'fa6-solid:house',
    },
    {
        name: LayoutTopNavigationName.ADMIN,
        icon: 'fa6-solid:gear',
        activeMatch: '/admin',
        meta: {
            [LayoutKey.REQUIRED_LOGGED_IN]: true,
            [LayoutKey.REQUIRED_PERMISSIONS]: [],
        },
    },
];
export const LayoutSideDefaultNavigation: NavigationItem<NavigationItemMeta>[] = [
    {
        name: 'Dashboard',
        type: 'link',
        url: '/',
        icon: 'fa6-solid:gauge-high',
        meta: { [LayoutKey.REQUIRED_LOGGED_IN]: true },
    },
    {
        // Deliberately url-less. `VCNavItem` renders an item that HAS
        // children as a submenu trigger and never reads its `url`
        // (`renderLeaf` runs only when `!hasChildren`), so a linked parent
        // owning a submenu is not expressible — the same reason the admin
        // "Auth" / "General" groups carry no url.
        //
        // `expanded` (@vuecs/navigation >= 4.5.0) keeps both directions
        // permanently visible instead of collapsing them whenever the active
        // route sits outside the section: this reads as a titled section, not
        // a disclosure. No trigger is rendered in that mode, so the label is
        // inert — which is why the section still needs its own leaf children
        // rather than being a link.
        //
        // Analyses have no top-level entry of their own: they belong to a
        // project and are reached through `/projects/:id/analyses` (both
        // directions), which is also where the per-project approval queue
        // lives.
        name: 'Projects',
        type: 'link',
        expanded: true,
        icon: 'fa6-solid:diagram-project',
        // An analysis lives at `/analyses/:id`, which matches none of this
        // group's urls. Without this the whole default sidebar scores 0 there
        // and "Dashboard" wins by default — `calculateItemScoreForPath` returns 1
        // for `url === '/'` unconditionally, making it the fallback winner on
        // any otherwise-unmatched path. The group cannot be elected active
        // itself (a parent's score seeds its children's, so a child always
        // scores at least as high), but the match puts the section on the
        // active trail, which is what highlights and expands it.
        activeMatch: '/analyses',
        meta: {
            [LayoutKey.REQUIRED_LOGGED_IN]: true,
            [LayoutKey.REQUIRED_PERMISSIONS]: [
                PermissionName.PROJECT_CREATE,
                PermissionName.PROJECT_DELETE,
                PermissionName.PROJECT_UPDATE,
                PermissionName.PROJECT_APPROVE,

                PermissionName.ANALYSIS_READ,

                PermissionName.ANALYSIS_CREATE,
                PermissionName.ANALYSIS_DELETE,
                PermissionName.ANALYSIS_UPDATE,
                PermissionName.ANALYSIS_APPROVE,

                PermissionName.ANALYSIS_RESULT_READ,
                PermissionName.ANALYSIS_EXECUTION_START,
                PermissionName.ANALYSIS_EXECUTION_STOP,
            ],
        },
        children: [
            {
                name: 'Outgoing',
                type: 'link',
                url: '/projects',
                icon: 'fa6-solid:file-export',
                meta: {
                    [LayoutKey.REQUIRED_LOGGED_IN]: true,
                    [LayoutKey.REQUIRED_PERMISSIONS]: [
                        PermissionName.PROJECT_CREATE,
                        PermissionName.PROJECT_DELETE,
                        PermissionName.PROJECT_UPDATE,

                        PermissionName.ANALYSIS_READ,

                        PermissionName.ANALYSIS_CREATE,
                        PermissionName.ANALYSIS_DELETE,
                        PermissionName.ANALYSIS_UPDATE,

                        PermissionName.ANALYSIS_RESULT_READ,
                        PermissionName.ANALYSIS_EXECUTION_START,
                        PermissionName.ANALYSIS_EXECUTION_STOP,
                    ],
                },
            },
            {
                name: 'Incoming',
                type: 'link',
                url: '/projects/in',
                icon: 'fa6-solid:file-import',
                meta: {
                    [LayoutKey.REQUIRED_LOGGED_IN]: true,
                    [LayoutKey.REQUIRED_PERMISSIONS]: [
                        PermissionName.PROJECT_APPROVE,
                    ],
                },
            },
        ],
    },
    {
        // Gated like the only entry it heads. A separator renders as visible
        // text (`vc-nav-separator`) and is NOT dropped when the items below
        // it are filtered out, so an ungated one would dangle over nothing
        // for a logged-in user — account self-service moved to the header's
        // link into the Authup account console.
        name: 'Others',
        type: 'separator',
        meta: { [LayoutKey.REQUIRED_LOGGED_OUT]: true },
    },
    {
        name: 'Login',
        type: 'link',
        url: '/login',
        icon: 'fa6-solid:right-to-bracket',
        meta: { [LayoutKey.REQUIRED_LOGGED_OUT]: true },
    },
];

/**
 * What opens the admin pages of the nodes (any of them): for the navigation,
 * the route guard and the node health on the admin start page.
 */
export const ADMIN_NODES_PERMISSIONS: string[] = [
    PermissionName.NODE_CREATE,
    PermissionName.NODE_DELETE,
    PermissionName.NODE_UPDATE,
];

export const LayoutSideAdminNavigation: NavigationItem<NavigationItemMeta>[] = [
    {
        name: 'Auth',
        type: 'link',
        icon: 'fa6-solid:lock',
        meta: {
            [LayoutKey.REQUIRED_LOGGED_IN]: true,
            [LayoutKey.REQUIRED_PERMISSIONS]: [
                AuthupPermissionName.REALM_CREATE,
                AuthupPermissionName.REALM_UPDATE,
                AuthupPermissionName.REALM_DELETE,

                AuthupPermissionName.IDENTITY_PROVIDER_CREATE,
                AuthupPermissionName.IDENTITY_PROVIDER_UPDATE,
                AuthupPermissionName.IDENTITY_PROVIDER_DELETE,

                AuthupPermissionName.USER_CREATE,
                AuthupPermissionName.USER_UPDATE,
                AuthupPermissionName.USER_DELETE,

                AuthupPermissionName.ROLE_CREATE,
                AuthupPermissionName.ROLE_UPDATE,
                AuthupPermissionName.ROLE_DELETE,
                AuthupPermissionName.ROLE_PERMISSION_CREATE,
                AuthupPermissionName.ROLE_PERMISSION_DELETE,

                AuthupPermissionName.PERMISSION_CREATE,
                AuthupPermissionName.PERMISSION_UPDATE,
                AuthupPermissionName.PERMISSION_DELETE,
            ],
        },
        children: [
            {
                name: 'Realms',
                type: 'link',
                url: '/admin/realms',
                icon: 'fa6-solid:building-columns',
                meta: {
                    [LayoutKey.REQUIRED_LOGGED_IN]: true,
                    [LayoutKey.REQUIRED_PERMISSIONS]: [
                        AuthupPermissionName.REALM_CREATE,
                        AuthupPermissionName.REALM_UPDATE,
                        AuthupPermissionName.REALM_DELETE,

                        AuthupPermissionName.IDENTITY_PROVIDER_CREATE,
                        AuthupPermissionName.IDENTITY_PROVIDER_DELETE,
                    ],
                },
            },
            {
                name: 'Clients',
                type: 'link',
                url: '/admin/clients',
                icon: 'fa6-solid:ghost',
                meta: {
                    [LayoutKey.REQUIRED_LOGGED_IN]: true,
                    [LayoutKey.REQUIRED_PERMISSIONS]: [
                        AuthupPermissionName.CLIENT_READ,
                        AuthupPermissionName.CLIENT_CREATE,
                        AuthupPermissionName.CLIENT_UPDATE,
                        AuthupPermissionName.CLIENT_DELETE,
                    ],
                },
            },
            {
                name: 'Identity Providers',
                type: 'link',
                url: '/admin/identity-providers',
                icon: 'fa6-solid:atom',
                meta: {
                    [LayoutKey.REQUIRED_LOGGED_IN]: true,
                    [LayoutKey.REQUIRED_PERMISSIONS]: [
                        AuthupPermissionName.IDENTITY_PROVIDER_CREATE,
                        AuthupPermissionName.IDENTITY_PROVIDER_UPDATE,
                        AuthupPermissionName.IDENTITY_PROVIDER_DELETE,
                    ],
                },
            },
            {
                name: 'Users',
                type: 'link',
                url: '/admin/users',
                icon: 'fa6-solid:user',
                meta: {
                    [LayoutKey.REQUIRED_LOGGED_IN]: true,
                    [LayoutKey.REQUIRED_PERMISSIONS]: [
                        AuthupPermissionName.USER_CREATE,
                        AuthupPermissionName.USER_UPDATE,
                        AuthupPermissionName.USER_DELETE,
                    ],
                },
            },
            {
                name: 'Roles',
                type: 'link',
                url: '/admin/roles',
                icon: 'fa6-solid:users',
                meta: {
                    [LayoutKey.REQUIRED_LOGGED_IN]: true,
                    [LayoutKey.REQUIRED_PERMISSIONS]: [
                        AuthupPermissionName.ROLE_CREATE,
                        AuthupPermissionName.ROLE_UPDATE,
                        AuthupPermissionName.ROLE_DELETE,

                        AuthupPermissionName.ROLE_PERMISSION_CREATE,
                        AuthupPermissionName.ROLE_PERMISSION_DELETE,
                    ],
                },
            },
            {
                name: 'Policies',
                type: 'link',
                url: '/admin/policies',
                icon: 'fa6-solid:scale-balanced',
                meta: {
                    [LayoutKey.REQUIRED_LOGGED_IN]: true,
                    [LayoutKey.REQUIRED_PERMISSIONS]: [
                        AuthupPermissionName.PERMISSION_READ,
                        AuthupPermissionName.PERMISSION_CREATE,
                        AuthupPermissionName.PERMISSION_UPDATE,
                        AuthupPermissionName.PERMISSION_DELETE,
                    ],
                },
            },
            {
                name: 'Permissions',
                type: 'link',
                url: '/admin/permissions',
                icon: 'fa6-solid:key',
                meta: {
                    [LayoutKey.REQUIRED_LOGGED_IN]: true,
                    [LayoutKey.REQUIRED_PERMISSIONS]: [
                        AuthupPermissionName.PERMISSION_CREATE,
                        AuthupPermissionName.PERMISSION_UPDATE,
                        AuthupPermissionName.PERMISSION_DELETE,
                    ],
                },
            },
        ],
    },
    {
        name: 'General',
        type: 'link',
        icon: 'fa6-solid:globe',
        meta: {
            [LayoutKey.REQUIRED_LOGGED_IN]: true,
            [LayoutKey.REQUIRED_PERMISSIONS]: [
                PermissionName.NODE_CREATE,
                PermissionName.NODE_DELETE,
                PermissionName.NODE_UPDATE,

                PermissionName.MASTER_IMAGE_MANAGE,
                PermissionName.REGISTRY_MANAGE,
                PermissionName.REGISTRY_PROJECT_MANAGE,
            ],
        },
        children: [
            {
                name: 'Events',
                type: 'link',
                url: '/admin/events',
                icon: 'fa6-solid:bullhorn',
                meta: {
                    [LayoutKey.REQUIRED_LOGGED_IN]: true,
                    [LayoutKey.REQUIRED_PERMISSIONS]: [
                        PermissionName.EVENT_DELETE,
                        PermissionName.EVENT_READ,
                    ],
                },
            },
            {
                name: 'Nodes',
                type: 'link',
                url: '/admin/nodes',
                icon: 'fa6-solid:server',
                meta: {
                    [LayoutKey.REQUIRED_LOGGED_IN]: true,
                    [LayoutKey.REQUIRED_PERMISSIONS]: ADMIN_NODES_PERMISSIONS,
                },
            },
            {
                name: 'Master Images',
                type: 'link',
                url: '/admin/master-images',
                icon: 'fa6-solid:atom',
                meta: {
                    [LayoutKey.REQUIRED_LOGGED_IN]: true,
                    [LayoutKey.REQUIRED_PERMISSIONS]: [
                        PermissionName.MASTER_IMAGE_MANAGE,
                    ],
                },
            },
            {
                name: 'Image Registry',
                type: 'link',
                url: '/admin/registry',
                icon: 'fa6-brands:docker',
                meta: {
                    [LayoutKey.REQUIRED_LOGGED_IN]: true,
                    [LayoutKey.REQUIRED_PERMISSIONS]: [
                        PermissionName.REGISTRY_MANAGE,
                        PermissionName.REGISTRY_PROJECT_MANAGE,
                    ],
                },
            },
        ],
    },

];
