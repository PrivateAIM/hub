/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { createURLCodec } from '@rapiq/codec-url';
import type {
    IQuery,
    ObjectLiteral,
    Schema,
} from '@rapiq/core';
import {
    Query,
    SchemaRegistry,
    isObject,
} from '@rapiq/core';
import { analysisSchema } from '../entities/analysis/schema.ts';
import { analysisBucketSchema } from '../entities/analysis-bucket/schema.ts';
import { analysisBucketFileSchema } from '../entities/analysis-bucket-file/schema.ts';
import { analysisNodeRelationSchema, analysisNodeSchema } from '../entities/analysis-node/schema.ts';
import { masterImageSchema } from '../entities/master-image/schema.ts';
import { masterImageGroupSchema } from '../entities/master-image-group/schema.ts';
import { nodeSchema } from '../entities/node/schema.ts';
import { nodeComponentSchema } from '../entities/node-component/schema.ts';
import { projectSchema } from '../entities/project/schema.ts';
import { projectNodeRelationSchema, projectNodeSchema } from '../entities/project-node/schema.ts';
import { registrySchema } from '../entities/registry/schema.ts';
import { registryProjectSchema } from '../entities/registry-project/schema.ts';
import { pruneUnreachedRelationKeys, widenSparseRelationProjections } from './reach.ts';
import type { DecodeQueryOptions, QueryDecodeContext } from './types.ts';

/**
 * Registry of every entity schema — the server-side allow-list layer.
 * Relation traversal (e.g. an `analysis.name` filter) resolves through
 * the `schemaMapping` of the owning schema into the related schema's own
 * allow-lists.
 *
 * The registry deliberately lives in core (persistence-agnostic): the
 * schemas are security policy over the domain types, and services consume
 * them to decode wire queries into the rapiq IR. The database module only
 * executes the decoded IR; the allow-lists themselves stay explicit and are
 * never auto-derived from entity metadata.
 *
 * Because an allow-list entry is a bare string, the compiler checks it against
 * the domain type but never against the TypeORM column metadata. That gap is
 * closed by `test/unit/core/query/schema-entity-parity.spec.ts`, which runs
 * rapiq's `assertSchemaMatchesEntity` over every schema in this registry that
 * has a backing entity.
 */
export const schemaRegistry = new SchemaRegistry();

/**
 * Every entity schema the registry knows about. Exported so
 * `test/unit/core/query/schema-entity-parity.spec.ts` can assert it covers ALL
 * of them — otherwise a schema added later would silently go unguarded.
 *
 * Schema is invariant in its record type, so a heterogeneous registry of
 * Schema<Node> | Schema<Analysis> | ... can only be typed as Schema<any>[].
 */
export const entitySchemas: Schema<any>[] = [
    analysisSchema,
    analysisBucketSchema,
    analysisBucketFileSchema,
    analysisNodeSchema,
    masterImageSchema,
    masterImageGroupSchema,
    nodeSchema,
    nodeComponentSchema,
    projectSchema,
    projectNodeSchema,
    registrySchema,
    registryProjectSchema,
];

for (const schema of entitySchemas) {
    schemaRegistry.add(schema);
}

// Each reached through its parent only: no endpoint serves it, so it is no entity
// schema and has no cache tag. A cached read must not filter through it.
schemaRegistry.add(analysisNodeRelationSchema);
schemaRegistry.add(projectNodeRelationSchema);

/**
 * URL transport codec bound to the schema registry: decodes both the v2
 * expression dialect (stamped or detected) and legacy v1 bracket payloads,
 * so pre-v2 clients keep working.
 */
export const queryCodec = createURLCodec(schemaRegistry);

/**
 * Decode a raw wire query (routup `useRequestQuery` output or a raw query
 * string) against a registered schema into the rapiq IR. The schema's
 * allow-lists, defaults and pagination bounds are applied here —
 * downstream consumers (repository adapters) only execute the returned
 * query.
 *
 * Async because the relations read gate (`createRelationsReadGate`) awaits
 * the actor's permission check, and rapiq refuses async hooks on the
 * synchronous decode.
 */
export async function decodeQuery<RECORD extends ObjectLiteral = ObjectLiteral>(
    input: unknown,
    options: DecodeQueryOptions<RECORD>,
): Promise<IQuery> {
    const normalized = isObject(input) || typeof input === 'string' ? input : {};

    const parsed = await queryCodec.decodeAsync(normalized, {
        // Schema<RECORD> is invariant; the codec's non-generic options
        // accept Schema<ObjectLiteral>, so collapse the variance here.
        schema: options.schema as Schema<any> | string,
        parameters: options.parameters,
        ...(options.throwOnFailure ? { throwOnFailure: true } : {}),
        context: {
            actor: options.actor,
            root: typeof options.schema === 'string' ? options.schema : options.schema.name,
        } satisfies QueryDecodeContext,
    });

    if (!parsed) {
        return new Query({});
    }

    const schema = typeof options.schema === 'string' ?
        schemaRegistry.get(options.schema) :
        options.schema as Schema<any>;

    if (!options.actor || !schema) {
        return parsed;
    }

    const pruned = await pruneUnreachedRelationKeys(parsed, schema, schemaRegistry, options.actor);

    return widenSparseRelationProjections(pruned, schema, schemaRegistry, options.actor);
}

