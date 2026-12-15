/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { defineSchema } from '@rapiq/core';
import type { Registry } from '@privateaim/core-kit';
import { DomainType } from '@privateaim/core-kit';
import { createRootOnlyFieldsGate } from '../../query/fields.ts';

export const registrySchema = defineSchema<Registry>({
    name: DomainType.REGISTRY,
    strict: true,
    // `name` rides its UNIQUE. The UNIQUE(host) is deliberately not declared:
    // `host` is not queryable.
    indexes: [
        ['id'],
        ['name'],
        ['createdAt'],
        ['updatedAt'],
    ],
    // a filter value is cast by its column's type, never guessed from its text. uuid
    // keys stay undeclared: a malformed id must keep answering 400 (sanitizeError).
    types: { name: 'string' },
    fields: {
        default: ['id', 'name', 'host', 'accountName', 'createdAt', 'updatedAt'],
        allowed: ['id', 'name', 'host', 'accountName', 'createdAt', 'updatedAt', 'accountSecret'],
        // A select:false credential, gated by the service on its own
        // endpoint only; never served through a relation fieldset.
        validate: createRootOnlyFieldsGate(['accountSecret' satisfies keyof Registry]),
    },
    filters: { allowed: ['id', 'name'], indexed: true },
    sorts: { allowed: ['id', 'updatedAt', 'createdAt'], indexed: true },
    pagination: { maxLimit: 50 },
});
