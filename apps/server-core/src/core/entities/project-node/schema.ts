/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { IFilter } from '@rapiq/core';
import { ErrorCode, FiltersParseError, defineSchema } from '@rapiq/core';
import type { ProjectNode } from '@privateaim/core-kit';
import { DomainType } from '@privateaim/core-kit';
import { createTimestampFiltersGate } from '@privateaim/server-kit';
import { createRelationsReadGate } from '../../query/relations.ts';
import type { QueryDecodeContext } from '../../query/types.ts';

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
    types: {
        approvalStatus: 'string',
        createdAt: 'date',
    },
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
        allowed: ['approvalStatus', 'projectRealmId', 'projectId', 'nodeRealmId', 'nodeId', 'createdAt'],
        indexed: true,
        validate: createTimestampFiltersGate(),
    },
    relations: { allowed: ['node', 'project'], validate: createRelationsReadGate(schemaMapping) },
    sorts: {
        allowed: ['approvalStatus', 'createdAt', 'updatedAt'],
        indexed: true,
    },
    // read by `@stats` only: a decode that does not name these two, the list's
    // included, leaves them unread. Closed sets only, so a statistic stays small.
    groups: {
        allowed: ['approvalStatus'],
        functions: { bucket: { allowed: ['createdAt'] } },
    },
    aggregates: { functions: { count: {} } },
    pagination: { maxLimit: 50 },
    schemaMapping,
});

/**
 * The nodes of a project as `projectNodes` reads them: to filter by the
 * approval status only, and never further. With `projectNodeSchema` as the
 * target, a filter could go back through `project` and repeat the relation.
 *
 * Only the project repository renders it (`ProjectNodeApprovalKeyResolver`), so
 * a filter from another entity through `project` is refused, not dropped: that
 * would widen the result.
 */
export const projectNodeRelationSchema = defineSchema<ProjectNode>({
    name: 'projectNodeRelation',
    strict: true,
    indexes: [['approvalStatus', 'createdAt']],
    types: { approvalStatus: 'string' },
    fields: { default: [] },
    filters: {
        allowed: ['approvalStatus'],
        indexed: true,
        validate: (input: IFilter, context?: QueryDecodeContext) => {
            if (context?.root === DomainType.PROJECT) {
                return input;
            }

            throw new FiltersParseError({
                message: 'The nodes of a project filter projects only.',
                code: ErrorCode.KEY_INVALID,
            });
        },
        relations: [],
    },
    relations: { allowed: [] },
    sorts: { allowed: [] },
});
