/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { PermissionName } from '@privateaim/kit';

/**
 * REGISTRY_PROJECT_MANAGE reads too: a project is created in, and shown below,
 * a registry. None of these reveals the registry's secret.
 */
export const REGISTRY_READ_PERMISSIONS = [
    PermissionName.REGISTRY_READ,
    PermissionName.REGISTRY_MANAGE,
    PermissionName.REGISTRY_PROJECT_MANAGE,
];
