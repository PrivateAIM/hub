/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { assertSchemaMatchesEntity } from '@rapiq/adapter-typeorm';
import {
    collectNonLeadingQueryKeys,
    collectUncoveredColumns,
    toMetadataOnlyDataSourceOptions,
} from '@privateaim/server-test-kit';
import type { EntityTarget } from 'typeorm';
import { DataSource } from 'typeorm';
import {
    afterAll,
    beforeAll,
    describe,
    expect,
    it,
} from 'vitest';
import {
    BucketEntity,
    BucketFileEntity,
} from '../../../../src/adapters/database/index.ts';
import {
    bucketFileSchema,
    bucketSchema,
    entitySchemas,
} from '../../../../src/core/index.ts';
import { DataSourceOptionsBuilder } from '../../../../src/app/modules/database/index.ts';

/**
 * Plan 017 guard — see the twin in server-core. A rapiq schema's allow-lists are
 * strings the compiler only checks against the domain TYPE, never against the
 * entity metadata, so a stale key surfaces at runtime or silently drops a field
 * from every collection response.
 */
const SCHEMA_ENTITY_TARGETS: [string, any, EntityTarget<any>][] = [
    ['bucket', bucketSchema, BucketEntity],
    ['bucketFile', bucketFileSchema, BucketFileEntity],
];

describe('core/query (schema ↔ entity parity)', () => {
    let dataSource: DataSource;

    beforeAll(async () => {
        dataSource = new DataSource(
            toMetadataOnlyDataSourceOptions(new DataSourceOptionsBuilder().buildWith({
                type: 'better-sqlite3',
                database: ':memory:',
            })),
        );

        await dataSource.initialize();
    });

    afterAll(async () => {
        if (dataSource?.isInitialized) {
            await dataSource.destroy();
        }
    });

    // SCHEMA_ENTITY_TARGETS is hand-maintained, so without this a schema added
    // later would silently go unguarded rather than fail.
    it('should cover every schema in the registry', () => {
        expect(entitySchemas.length).toBeGreaterThan(0);
        expect(SCHEMA_ENTITY_TARGETS.map(([, schema]) => schema.name).sort())
            .toEqual(entitySchemas.map((schema) => schema.name).sort());
    });

    // The other direction, which `assertSchemaMatchesEntity` does not check: a
    // column in neither `fields.default` nor `fields.allowed` is silently absent
    // from every response, because rapiq derives the root projection from
    // `fields`. No error is raised — the property just never appears.
    it.each(SCHEMA_ENTITY_TARGETS)('should expose every %s column through fields', (_name, schema, target) => {
        expect(collectUncoveredColumns(schema, dataSource.getMetadata(target))).toEqual([]);
    });
    it.each(SCHEMA_ENTITY_TARGETS)('should resolve every %s schema key against the entity', (_name, schema, target) => {
        expect(() => assertSchemaMatchesEntity(schema, target, dataSource)).not.toThrow();
    });

    /**
     * Issue #1842 invariant: every allow-listed filter and sort key must LEAD a
     * declared `indexes` sequence. Anchor-mode filters require one conjunct per
     * AND group to lead a declared index and indexed sorts must equal a
     * leftmost prefix of one — so a key that leads nothing makes enforcement
     * reject (filters, a hard 400) or drop (sorts, silently unsorted) a query
     * the allow-lists themselves advertise. `assertSchemaMatchesEntity` above
     * guards the other half (every declared sequence is backed by a real
     * entity structure); together the two make the allow-lists, the
     * declarations and the database agree.
     */
    it.each(SCHEMA_ENTITY_TARGETS)('should let every %s filter and sort key lead a declared index', (_name, schema) => {
        expect(collectNonLeadingQueryKeys(schema.describe())).toEqual([]);
    });

    // The policy OPT-IN, which nothing else pins: deleting `indexed: true`
    // from a schema keeps the invariant green (the indexes are still
    // declared), keeps `assertSchemaMatchesEntity` green and keeps every wire
    // probe answering 200 — enforcement is just silently off, the exact state
    // #1842 exists to prevent. `describe()` normalizes the opt-in to
    // 'anchor' / true, and to false when it is absent.
    it('should keep the indexed policies switched on for every schema', () => {
        const offenders = entitySchemas
            .map((schema) => schema.describe())
            .filter((description) => description.filters?.indexed !== 'anchor' ||
                description.sorts?.indexed !== true)
            .map((description) => description.name);

        expect(offenders).toEqual([]);
    });
});
