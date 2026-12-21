/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

/**
 * The `data.diff` keys an analysis event passes to its participants: an
 * approval, build, distribution or execution change is stored as `updated`,
 * with the change only in the diff. Every other key stays behind
 * `event_read` (#2173).
 */
export const ANALYSIS_EVENT_DIFF_KEYS = [
    'approvalStatus',
    'buildStatus',
    'distributionStatus',
    'executionStatus',
] as const;
