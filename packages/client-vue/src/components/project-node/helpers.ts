/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { ProjectNodeApprovalStatus } from '@privateaim/core-kit';
import type { NodeAvatarStatus } from '../node/types';

/**
 * A project-node join's approval as one of three states: a join without a
 * decision (`null`) is pending.
 */
export function toProjectNodeApprovalState(status: `${ProjectNodeApprovalStatus}` | null | undefined): NodeAvatarStatus {
    switch (status) {
        case ProjectNodeApprovalStatus.APPROVED:
            return 'approved';
        case ProjectNodeApprovalStatus.REJECTED:
            return 'rejected';
        default:
            return 'pending';
    }
}
