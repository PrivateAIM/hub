/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { PermissionName } from '@privateaim/kit';

/**
 * What opens the analyses pages of a project (any of them), for the route
 * guard and for every link to the page.
 */
export const PROJECT_ANALYSES_PERMISSIONS: string[] = [
    PermissionName.ANALYSIS_READ,
    PermissionName.ANALYSIS_CREATE,
    PermissionName.ANALYSIS_UPDATE,
    PermissionName.ANALYSIS_DELETE,

    PermissionName.ANALYSIS_RESULT_READ,

    PermissionName.ANALYSIS_EXECUTION_START,
    PermissionName.ANALYSIS_EXECUTION_STOP,
];

export const PROJECT_REQUESTS_PERMISSIONS: string[] = [
    PermissionName.ANALYSIS_APPROVE,
];
