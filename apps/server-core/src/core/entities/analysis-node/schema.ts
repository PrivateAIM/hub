/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { defineSchema } from '@rapiq/core';
import type { AnalysisNode } from '@privateaim/core-kit';
import { DomainType } from '@privateaim/core-kit';
import { createTimestampFiltersGate } from '@privateaim/server-kit';
import { createRelationsReadGate } from '../../query/relations.ts';

const schemaMapping = {
    node: DomainType.NODE,
    analysis: DomainType.ANALYSIS,
};

export const analysisNodeSchema = defineSchema<AnalysisNode>({
    name: DomainType.ANALYSIS_NODE,
    strict: true,
    // `nodeId` anchors through the UNIQUE(nodeId, analysisId) it leads,
    // `analysisId` through its own single, each realm through its
    // (realm, opposite id) composite; the status composites back
    // `sort=approvalStatus,-createdAt`.
    indexes: [
        ['nodeId', 'analysisId'],
        ['analysisId'],
        ['analysisRealmId', 'nodeId'],
        ['nodeRealmId', 'analysisId'],
        ['approvalStatus', 'createdAt'],
        ['executionStatus', 'createdAt'],
        ['createdAt'],
        ['updatedAt'],
    ],
    // a filter value is cast by its column's type, never guessed from its text. uuid
    // keys stay undeclared: a malformed id must keep answering 400 (sanitizeError).
    types: {
        executionStatus: 'string',
        approvalStatus: 'string',
        createdAt: 'date',
    },
    fields: {
        default: [
            'id',
            'approvalStatus',
            'executionStatus',
            'executionProgress',
            'comment',
            'artifactTag',
            'artifactDigest',
            'createdAt',
            'updatedAt',
            'analysisId',
            'analysisRealmId',
            'nodeId',
            'nodeRealmId',
        ],
    },
    filters: {
        allowed: ['executionStatus', 'approvalStatus', 'analysisId', 'analysisRealmId', 'nodeId', 'nodeRealmId', 'createdAt'],
        indexed: true,
        validate: createTimestampFiltersGate(),
    },
    relations: { allowed: ['node', 'analysis'], validate: createRelationsReadGate(schemaMapping) },
    sorts: {
        allowed: ['approvalStatus', 'executionStatus', 'createdAt', 'updatedAt'],
        indexed: true,
    },
    // read by `@stats` only: a decode that does not name these two, the list's
    // included, leaves them unread. Closed sets only, so a statistic stays small.
    groups: {
        allowed: ['approvalStatus', 'executionStatus'],
        functions: { bucket: { allowed: ['createdAt'] } },
    },
    aggregates: { functions: { count: {} } },
    pagination: { maxLimit: 50 },
    schemaMapping,
});

/**
 * The nodes of an analysis as its to-many `analysisNodes` relation reads them:
 * to filter by the node only, and never further. With `analysisNodeSchema` as
 * the target, a filter could go back through `analysis` and repeat the
 * relation (`analysisNodes.analysis.analysisNodes…`), and each repetition
 * multiplies the rows the database reads by the nodes of the analysis.
 */
export const analysisNodeRelationSchema = defineSchema<AnalysisNode>({
    name: 'analysisNodeRelation',
    strict: true,
    indexes: [['nodeId', 'analysisId']],
    fields: { default: [] },
    filters: {
        allowed: ['nodeId'],
        indexed: true,
        relations: [],
    },
    relations: { allowed: [] },
    sorts: { allowed: [] },
});
