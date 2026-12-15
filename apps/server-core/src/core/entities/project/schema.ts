/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { defineSchema } from '@rapiq/core';
import type { Project } from '@privateaim/core-kit';
import { DomainType } from '@privateaim/core-kit';
import { createRelationsReadGate } from '../../query/relations.ts';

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
    },
    fields: {
        default: ['id', 'name', 'displayName', 'description', 'nodes', 'analyses', 'createdAt', 'updatedAt', 'realmId', 'clientId', 'robotId', 'userId', 'masterImageId'],
        allowed: ['id', 'name', 'displayName', 'description', 'nodes', 'analyses', 'createdAt', 'updatedAt', 'realmId', 'clientId', 'robotId', 'userId', 'masterImageId'],
    },
    filters: { allowed: ['id', 'name', 'displayName', 'realmId', 'userId'], indexed: true },
    relations: { allowed: ['masterImage'], validate: createRelationsReadGate(schemaMapping) },
    sorts: { allowed: ['id', 'name', 'displayName', 'updatedAt', 'createdAt'], indexed: true },
    pagination: { maxLimit: 50 },
    schemaMapping,
});
