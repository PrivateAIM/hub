/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { PermissionName } from '@privateaim/kit';

/**
 * Unlike the global catalogs, registry project reads are narrowed to the
 * reach of the caller's grant. REGISTRY_MANAGE reads too, because it already
 * governs the secret column, the credentials route and the registry admin UI.
 * REGISTRY_PROJECT_SECRET_READ does not: it adds the secret to a read granted
 * by one of these.
 */
export const REGISTRY_PROJECT_READ_PERMISSIONS = [
    PermissionName.REGISTRY_PROJECT_READ,
    PermissionName.REGISTRY_PROJECT_MANAGE,
    PermissionName.REGISTRY_MANAGE,
];

/** The grants revealing `accountSecret`, which allows pushing images past Hub. */
export const REGISTRY_PROJECT_SECRET_READ_PERMISSIONS = [
    PermissionName.REGISTRY_PROJECT_SECRET_READ,
    PermissionName.REGISTRY_MANAGE,
];
