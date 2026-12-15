/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { defineSchema } from '@rapiq/core';
import type { ProjectNode } from '@privateaim/core-kit';
import { DomainType } from '@privateaim/core-kit';
import { createRelationsReadGate } from '../../query/relations.ts';

const schemaMapping = {
    node: DomainType.NODE,
    project: DomainType.PROJECT,
};

export const projectNodeSchema = defineSchema<ProjectNode>({
    name: DomainType.PROJECT_NODE,
    strict: true,
    // `projectId` anchors through the UNIQUE(projectId, nodeId) it leads,
    // `nodeId` through its own single, each realm through its
    // (realm, opposite id) composite; the status composite backs
    // `sort=approvalStatus,-createdAt`.
    indexes: [
        ['projectId', 'nodeId'],
        ['nodeId'],
        ['projectRealmId', 'nodeId'],
        ['nodeRealmId', 'projectId'],
        ['approvalStatus', 'createdAt'],
        ['createdAt'],
        ['updatedAt'],
    ],
    // a filter value is cast by its column's type, never guessed from its text. uuid
    // keys stay undeclared: a malformed id must keep answering 400 (sanitizeError).
    types: { approvalStatus: 'string' },
    fields: {
        default: [
            'id',
            'approvalStatus',
            'comment',
            'createdAt',
            'updatedAt',
            'projectId',
            'projectRealmId',
            'nodeId',
            'nodeRealmId',
        ],
    },
    filters: {
        allowed: ['approvalStatus', 'projectRealmId', 'projectId', 'nodeRealmId', 'nodeId'],
        indexed: true,
    },
    relations: { allowed: ['node', 'project'], validate: createRelationsReadGate(schemaMapping) },
    sorts: {
        allowed: ['approvalStatus', 'createdAt', 'updatedAt'],
        indexed: true,
    },
    pagination: { maxLimit: 50 },
    schemaMapping,
});
