/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { defineSchema } from '@rapiq/core';
import type { Project } from '@privateaim/core-kit';
import { DomainType } from '@privateaim/core-kit';
import { createTimestampFiltersGate } from '@privateaim/server-kit';
import { createRelationsReadGate } from '../../query/relations.ts';
import { projectNodeRelationSchema } from '../project-node/schema.ts';

const schemaMapping = { masterImage: DomainType.MASTER_IMAGE };

export const projectSchema = defineSchema<Project>({
    name: DomainType.PROJECT,
    strict: true,
    indexes: [
        ['id'],
        ['name'],
        ['displayName'],
        ['realmId'],
        ['userId'],
        ['createdAt'],
        ['updatedAt'],
    ],
    // a filter value is cast by its column's type, never guessed from its text. uuid
    // keys stay undeclared: a malformed id must keep answering 400 (sanitizeError).
    types: {
        name: 'string',
        displayName: 'string',
        createdAt: 'date',
    },
    fields: {
        default: ['id', 'name', 'displayName', 'description', 'nodes', 'analyses', 'createdAt', 'updatedAt', 'realmId', 'clientId', 'robotId', 'userId', 'masterImageId'],
        allowed: ['id', 'name', 'displayName', 'description', 'nodes', 'analyses', 'createdAt', 'updatedAt', 'realmId', 'clientId', 'robotId', 'userId', 'masterImageId'],
    },
    filters: {
        allowed: ['id', 'name', 'displayName', 'realmId', 'userId', 'createdAt'],
        indexed: true,
        validate: createTimestampFiltersGate(),
        // `projectNodes` is no relation of the entity: a key resolver of the
        // project repository renders it
        relations: ['masterImage', 'projectNodes'],
    },
    relations: { allowed: ['masterImage'], validate: createRelationsReadGate(schemaMapping) },
    sorts: { allowed: ['id', 'name', 'displayName', 'updatedAt', 'createdAt'], indexed: true },
    // read by `@stats` only: a decode that does not name these two, the list's
    // included, leaves them unread.
    groups: {
        allowed: [],
        functions: { bucket: { allowed: ['createdAt'] } },
    },
    aggregates: { functions: { count: {} } },
    pagination: { maxLimit: 50 },
    schemaMapping: { ...schemaMapping, projectNodes: projectNodeRelationSchema.name },
});
