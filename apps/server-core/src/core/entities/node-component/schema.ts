/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { defineSchema } from '@rapiq/core';
import type { NodeComponent } from '@privateaim/core-kit';
import { DomainType } from '@privateaim/core-kit';
import { createTimestampFiltersGate } from '@privateaim/server-kit';
import { createRelationsReadGate } from '../../query/relations.ts';

const schemaMapping = { node: DomainType.NODE };

const fields: (keyof NodeComponent)[] = [
    'id',
    'nodeId',
    'name',
    'version',
    'status',
    'message',
    'latency',
    'uptime',
    'checksTotal',
    'checksSuccessful',
    'reportedAt',
    'createdAt',
    'updatedAt',
];

export const nodeComponentSchema = defineSchema<NodeComponent>({
    name: DomainType.NODE_COMPONENT,
    strict: true,
    // `nodeId` anchors through the UNIQUE(nodeId, name) it leads. `reportedAt`
    // is neither filterable nor sortable: it sits behind a transformer.
    indexes: [
        ['id'],
        ['nodeId', 'name'],
        ['name', 'version'],
        ['version'],
        ['status'],
        ['createdAt'],
        ['updatedAt'],
    ],
    // a filter value is cast by its column's type, never guessed from its text. uuid
    // keys stay undeclared: a malformed id must keep answering 400 (sanitizeError).
    types: {
        name: 'string',
        version: 'string',
        status: 'string',
        createdAt: 'date',
    },
    fields: {
        default: fields,
        allowed: fields,
    },
    filters: {
        allowed: ['id', 'nodeId', 'name', 'version', 'status', 'createdAt'],
        indexed: true,
        validate: createTimestampFiltersGate(),
    },
    relations: { allowed: ['node'], validate: createRelationsReadGate(schemaMapping) },
    sorts: { allowed: ['name', 'version', 'updatedAt', 'createdAt'], indexed: true },
    // read by `@stats` only: a decode that does not name these two, the list's
    // included, leaves them unread. Closed sets only, so a statistic stays small.
    groups: {
        allowed: ['name', 'status'],
        functions: { bucket: { allowed: ['createdAt'] } },
    },
    aggregates: { functions: { count: {} } },
    pagination: { maxLimit: 50 },
    schemaMapping,
});
