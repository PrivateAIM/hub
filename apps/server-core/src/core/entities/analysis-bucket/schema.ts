/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { defineSchema } from '@rapiq/core';
import type { AnalysisBucket } from '@privateaim/core-kit';
import { DomainType } from '@privateaim/core-kit';
import { createRelationsReadGate } from '../../query/relations.ts';

const schemaMapping = { analysis: DomainType.ANALYSIS };

export const analysisBucketSchema = defineSchema<AnalysisBucket>({
    name: DomainType.ANALYSIS_BUCKET,
    strict: true,
    // The UNIQUE(bucketId, analysisId) is deliberately not declared: its leading
    // column `bucketId` is not queryable, and the declaration describes the
    // query surface, not the whole table.
    indexes: [
        ['analysisId'],
        ['type'],
        ['createdAt'],
        ['updatedAt'],
    ],
    // a filter value is cast by its column's type, never guessed from its text. uuid
    // keys stay undeclared: a malformed id must keep answering 400 (sanitizeError).
    types: { type: 'string' },
    fields: {
        default: ['id', 'type', 'bucketId', 'analysisId', 'realmId', 'createdAt', 'updatedAt'],
        allowed: ['id', 'type', 'bucketId', 'analysisId', 'realmId', 'createdAt', 'updatedAt'],
    },
    filters: { allowed: ['analysisId', 'type'], indexed: true },
    relations: { allowed: ['analysis'], validate: createRelationsReadGate(schemaMapping) },
    sorts: { allowed: ['type', 'createdAt', 'updatedAt'], indexed: true },
    pagination: { maxLimit: 50 },
    schemaMapping,
});
