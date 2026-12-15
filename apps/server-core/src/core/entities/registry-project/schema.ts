/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { defineSchema } from '@rapiq/core';
import type { RegistryProject } from '@privateaim/core-kit';
import { DomainType } from '@privateaim/core-kit';
import { createRelationsReadGate } from '../../query/relations.ts';
import { createRootOnlyFieldsGate } from '../../query/fields.ts';

const schemaMapping = { registry: DomainType.REGISTRY };

export const registryProjectSchema = defineSchema<RegistryProject>({
    name: DomainType.REGISTRY_PROJECT,
    strict: true,
    // `name` and `externalName` anchor through the uniques they lead;
    // `registryId` sits in their non-leading positions and needs its own
    // single. The UNIQUE(externalId, registryId) is deliberately not declared:
    // `externalId` is not queryable.
    indexes: [
        ['id'],
        ['name', 'registryId'],
        ['externalName', 'registryId'],
        ['registryId'],
        ['type'],
        ['createdAt'],
        ['updatedAt'],
    ],
    // a filter value is cast by its column's type, never guessed from its text. uuid
    // keys stay undeclared: a malformed id must keep answering 400 (sanitizeError).
    types: {
        name: 'string',
        externalName: 'string',
        type: 'string',
    },
    fields: {
        default: ['id', 'name', 'type', 'public', 'externalName', 'externalId', 'accountId', 'accountName', 'webhookName', 'webhookExists', 'registryId', 'realmId', 'createdAt', 'updatedAt'],
        allowed: ['id', 'name', 'type', 'public', 'externalName', 'externalId', 'accountId', 'accountName', 'webhookName', 'webhookExists', 'registryId', 'realmId', 'createdAt', 'updatedAt', 'accountSecret'],
        // A select:false credential, gated by the service on its own
        // endpoint only; never served through a relation fieldset.
        validate: createRootOnlyFieldsGate(['accountSecret' satisfies keyof RegistryProject]),
    },
    // Filters and sorts never traverse into the registry (`relations: []`),
    // so a filter-only `registry.*` path cannot bypass the include gate.
    filters: {
        allowed: ['id', 'name', 'registryId', 'externalName', 'type'],
        indexed: true,
        relations: [],
    },
    relations: { allowed: ['registry'], validate: createRelationsReadGate(schemaMapping) },
    sorts: {
        allowed: ['id', 'updatedAt', 'createdAt'],
        indexed: true,
        relations: [],
    },
    pagination: { maxLimit: 50 },
    schemaMapping,
});
