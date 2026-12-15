/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { defineSchema } from '@rapiq/core';
import type { EventReference } from '@privateaim/telemetry-kit';
import { DomainType } from '@privateaim/telemetry-kit';

/**
 * The reference rows of an event, reachable only through `eventSchema`'s
 * `references` relation. `(refType, refId)` and `(refId)` are the entity indexes the filters
 * lead; `eventId` is a foreign key, never a query key.
 */
export const eventReferenceSchema = defineSchema<EventReference>({
    name: DomainType.EVENT_REFERENCE,
    strict: true,
    indexes: [
        ['refType', 'refId'],
        ['refId'],
    ],
    types: {
        refType: 'string',
        refId: 'string',
    },
    fields: { default: ['id', 'eventId', 'refType', 'refId'] },
    // throwOnFailure as on `eventSchema`: a dropped reference key would widen the list.
    filters: {
        allowed: ['refId', 'refType'],
        indexed: true,
        throwOnFailure: true,
    },
    sorts: { allowed: [], indexed: true },
});
