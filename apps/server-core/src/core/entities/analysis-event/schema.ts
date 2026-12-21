/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { defineSchema } from '@rapiq/core';
import type { AnalysisEvent } from '@privateaim/core-kit';

/**
 * The query surface of `GET /analyses/:id/events`: paging and the
 * `createdAt` order, which server-telemetry's event schema allows as its
 * only sort. The events are always narrowed to the analysis in the path, so
 * no filter is offered.
 */
export const analysisEventSchema = defineSchema<AnalysisEvent>({
    name: 'analysisEvent',
    strict: true,
    sorts: {
        allowed: ['createdAt'],
        default: { createdAt: 'DESC' },
    },
    pagination: { maxLimit: 50 },
});
