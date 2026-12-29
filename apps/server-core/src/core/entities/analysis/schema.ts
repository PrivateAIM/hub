/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { defineSchema } from '@rapiq/core';
import type { Analysis } from '@privateaim/core-kit';
import { DomainType } from '@privateaim/core-kit';
import { createTimestampFiltersGate } from '@privateaim/server-kit';
import { createRelationsReadGate } from '../../query/relations.ts';
import { analysisNodeRelationSchema } from '../analysis-node/schema.ts';

const schemaMapping = {
    project: DomainType.PROJECT,
    masterImage: DomainType.MASTER_IMAGE,
};

export const analysisSchema = defineSchema<Analysis>({
    name: DomainType.ANALYSIS,
    strict: true,
    indexes: [
        ['id'],
        ['name'],
        ['displayName'],
        ['projectId'],
        ['realmId'],
        ['userId'],
        ['buildStatus'],
        ['distributionStatus'],
        ['executionStatus'],
        ['configurationLocked'],
        ['clientId'],
        ['createdAt'],
        ['updatedAt'],
    ],
    // a filter value is cast by its column's type, never guessed from its text. uuid
    // keys stay undeclared: a malformed id must keep answering 400 (sanitizeError).
    types: {
        name: 'string',
        displayName: 'string',
        buildStatus: 'string',
        distributionStatus: 'string',
        executionStatus: 'string',
        configurationLocked: 'boolean',
        createdAt: 'date',
    },
    fields: {
        default: ['id', 'name', 'displayName', 'description', 'nodes', 'nodesApproved', 'configurationLocked', 'configurationEntrypointValid', 'configurationImageValid', 'configurationNodeAggregatorValid', 'configurationNodeDefaultValid', 'configurationNodesValid', 'distributionStatus', 'distributionProgress', 'distributionNodesValid', 'buildStatus', 'buildProgress', 'buildHash', 'buildOs', 'buildSize', 'executionStatus', 'executionProgress', 'createdAt', 'updatedAt', 'registryId', 'clientId', 'realmId', 'userId', 'projectId', 'masterImageId', 'imageCommandArguments'],
        allowed: ['id', 'name', 'displayName', 'description', 'nodes', 'nodesApproved', 'configurationLocked', 'configurationEntrypointValid', 'configurationImageValid', 'configurationNodeAggregatorValid', 'configurationNodeDefaultValid', 'configurationNodesValid', 'distributionStatus', 'distributionProgress', 'distributionNodesValid', 'buildStatus', 'buildProgress', 'buildHash', 'buildOs', 'buildSize', 'executionStatus', 'executionProgress', 'createdAt', 'updatedAt', 'registryId', 'clientId', 'realmId', 'userId', 'projectId', 'masterImageId', 'imageCommandArguments'],
    },
    // `description` is deliberately NOT filterable: it is a `text` column, which
    // cannot carry a plain index under MySQL's utf8mb4 3072-byte key limit, and
    // the indexed-filters invariant requires every allowed key to lead a real
    // index. Nothing in client-vue/client-ui ever filtered on it.
    filters: {
        allowed: ['id', 'name', 'displayName', 'projectId', 'realmId', 'userId', 'buildStatus', 'distributionStatus', 'executionStatus', 'configurationLocked', 'clientId', 'createdAt'],
        indexed: true,
        validate: createTimestampFiltersGate(),
        // `analysisNodes` is a to-many relation to filter by only (one correlated
        // EXISTS): never in `relations.allowed`, or a page would join its nodes.
        relations: ['project', 'masterImage', 'analysisNodes'],
    },
    relations: { allowed: ['project', 'masterImage'], validate: createRelationsReadGate(schemaMapping) },
    sorts: {
        allowed: ['name', 'displayName', 'createdAt', 'updatedAt'],
        default: { updatedAt: 'DESC' },
        indexed: true,
    },
    // read by `@stats` only: a decode that does not name these two, the list's
    // included, leaves them unread. Closed sets only, so a statistic stays small.
    groups: {
        allowed: ['buildStatus', 'distributionStatus', 'executionStatus', 'configurationLocked'],
        functions: { bucket: { allowed: ['createdAt'] } },
    },
    aggregates: { functions: { count: {} } },
    pagination: { maxLimit: 50 },
    schemaMapping: { ...schemaMapping, analysisNodes: analysisNodeRelationSchema.name },
});
