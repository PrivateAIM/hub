/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { DataSource } from 'typeorm';
import {
    afterAll,
    beforeAll,
    describe,
    expect,
    it,
} from 'vitest';
import { decodeQuery, eventSchema } from '../../../../src/core/index.ts';
import { DataSourceOptionsBuilder } from '../../../../src/app/modules/database/index.ts';
import { EventEntity } from '../../../../src/adapters/database/entities/event.ts';
import { EventRepositoryAdapter } from '../../../../src/app/modules/database/repositories/event/repository.ts';

/**
 * A reference is matched byte-exactly: `lower(col) = lower(?)` cannot use the
 * `(ref_type, ref_id)` index. The event's own keys keep the folding default.
 * The SQL is pinned rather than the matching, since MySQL's default collation
 * compares case-insensitively whatever the query says.
 */
describe('event reference case sensitivity', () => {
    const statements: string[] = [];

    function record(sql: string): void {
        statements.push(sql);
    }

    let dataSource: DataSource;
    let repository: EventRepositoryAdapter;

    beforeAll(async () => {
        dataSource = new DataSource(new DataSourceOptionsBuilder().buildWith({
            type: 'better-sqlite3',
            database: ':memory:',
        }));

        await dataSource.initialize();
        await dataSource.synchronize();

        Object.assign(dataSource, {
            logger: {
                logQuery: record,
                logQueryError() {},
                logQuerySlow() {},
                logSchemaBuild() {},
                logMigration() {},
                log() {},
            },
        });
        repository = new EventRepositoryAdapter(dataSource.getRepository(EventEntity));
    });

    afterAll(async () => {
        await dataSource.destroy();
    });

    const reads = {
        findMany: (filter: string) => repository.findMany(decodeQuery({ filter }, { schema: eventSchema })),
        count: (filter: string) => repository.count(decodeQuery({ filter }, { schema: eventSchema })),
        aggregate: (filter: string) => repository.aggregate(decodeQuery(
            {
                filter,
                group: 'bucket(createdAt,day)',
                aggregate: 'count',
            },
            { schema: eventSchema, parameters: ['filters', 'groups', 'aggregates'] },
        )),
    };

    const READS = ['findMany', 'count', 'aggregate'] as const;

    const sqlOf = async (filter: string, read: typeof READS[number]) => {
        statements.length = 0;

        await reads[read](filter);

        return statements.find((sql) => sql.startsWith('SELECT') && sql.includes('WHERE')) ?? '';
    };

    it.each(READS)('should compare a reference type and id without lower() in %s', async (read) => {
        const sql = await sqlOf("and(eq(references.refType,'node'),eq(references.refId,'abc'))", read);

        expect(sql).toContain('EXISTS');
        expect(sql).toMatch(/"ref_type" = \?/);
        expect(sql).toMatch(/"ref_id" = \?/);
        expect(sql).not.toMatch(/lower\([^)]*ref_(type|id)/i);
    });

    it.each(READS)('should keep the folding default for the event\'s own refId in %s', async (read) => {
        const sql = await sqlOf("eq(refId,'abc')", read);

        expect(sql).toMatch(/lower\("ev"\."ref_id"\)/);
    });
});
