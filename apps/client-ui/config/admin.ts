/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { 
    AdminSectionName, 
    adminSections, 
    defineAdmin, 
    pickAdminSections, 
} from '@authup/client-web-admin';
import { LayoutKey, LayoutNavigationID } from './layout';

/** The authup sections this UI mounts; the hub's own sections stay file-based pages. */
export const admin = defineAdmin({
    base: '/admin',
    breadcrumbRoot: {
        label: 'Admin', 
        url: '/admin', 
        icon: 'fa6-solid:gear', 
    },
    meta: { [LayoutKey.NAVIGATION_ID]: LayoutNavigationID.ADMIN },
    sections: pickAdminSections(adminSections, [
        AdminSectionName.REALMS,
        AdminSectionName.CLIENTS,
        AdminSectionName.IDENTITY_PROVIDERS,
        AdminSectionName.USERS,
        AdminSectionName.ROLES,
        AdminSectionName.POLICIES,
        AdminSectionName.PERMISSIONS,
        AdminSectionName.EVENTS,
    ]),
});
