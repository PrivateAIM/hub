/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { defineSchema } from '@rapiq/core';
import type { Node } from '@privateaim/core-kit';
import { DomainType } from '@privateaim/core-kit';
import { createTimestampFiltersGate } from '@privateaim/server-kit';
import { createRelationsReadGate } from '../../query/relations.ts';

const schemaMapping = {
    registryProject: DomainType.REGISTRY_PROJECT,
    registry: DomainType.REGISTRY,
};

export const nodeSchema = defineSchema<Node>({
    name: DomainType.NODE,
    strict: true,
    // `name` anchors through the UNIQUE(name, realmId) it leads. The
    // UNIQUE(externalName, registryId) is deliberately not declared: its leading
    // column is not queryable.
    indexes: [
        ['id'],
        ['name', 'realmId'],
        ['online'],
        ['hidden'],
        ['type'],
        ['clientId'],
        ['realmId'],
        ['robotId'],
        ['version'],
        ['createdAt'],
        ['updatedAt'],
    ],
    // a filter value is cast by its column's type, never guessed from its text. uuid
    // keys stay undeclared: a malformed id must keep answering 400 (sanitizeError).
    types: {
        name: 'string',
        online: 'boolean',
        hidden: 'boolean',
        type: 'string',
        version: 'string',
        createdAt: 'date',
    },
    fields: {
        default: ['id', 'name', 'clientId', 'externalName', 'hidden', 'type', 'online', 'publicKey', 'robotId', 'realmId', 'registryId', 'registryProjectId', 'version', 'createdAt', 'updatedAt'],
        allowed: ['id', 'name', 'clientId', 'externalName', 'hidden', 'type', 'online', 'publicKey', 'robotId', 'realmId', 'registryId', 'registryProjectId', 'version', 'createdAt', 'updatedAt'],
    },
    // Registry data is behind its own read grants, so filters and sorts never
    // traverse into it (`relations: []`): a filter- or sort-only path would
    // reveal registry fields through node membership and order without any
    // include. The policy applies per hop, so it also closes `node.registry*`
    // paths from the node-component and node junction schemas.
    filters: {
        allowed: ['id', 'name', 'online', 'hidden', 'type', 'clientId', 'realmId', 'robotId', 'version', 'createdAt'],
        indexed: true,
        validate: createTimestampFiltersGate(),
        relations: [],
    },
    relations: { allowed: ['registryProject', 'registry'], validate: createRelationsReadGate(schemaMapping) },
    sorts: {
        allowed: ['name', 'version', 'updatedAt', 'createdAt'],
        indexed: true,
        relations: [],
    },
    // read by `@stats` only: a decode that does not name these two, the list's
    // included, leaves them unread. Closed sets only, so a statistic stays small.
    groups: {
        allowed: ['online', 'hidden', 'type'],
        functions: { bucket: { allowed: ['createdAt'] } },
    },
    aggregates: { functions: { count: {} } },
    pagination: { maxLimit: 50 },
    schemaMapping,
});
