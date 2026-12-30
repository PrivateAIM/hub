/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { ICoreClient } from '@privateaim/core-http-kit';
import type { DashboardReadOptions, FailureReporter } from '../../dashboard/types';

export type NodeHealthOptions = {
    client: Pick<ICoreClient, 'node' | 'nodeComponent'>,
    realmId: DashboardReadOptions<unknown>['realmId'],
    reporter: FailureReporter,
};
