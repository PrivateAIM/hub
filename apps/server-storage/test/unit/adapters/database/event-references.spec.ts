/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { DomainType } from '@privateaim/storage-kit';
import {
    EVENT_REALM_KEYS,
    EVENT_REFERENCE_EXCLUDED_TYPE_KEYS,
    EVENT_REFERENCE_KEYS,
} from '@privateaim/server-telemetry-kit';
import { toMetadataOnlyDataSourceOptions } from '@privateaim/server-test-kit';
import { DataSource } from 'typeorm';
import {
    afterAll,
    beforeAll,
    describe,
    expect,
    it,
} from 'vitest';
import { DataSourceOptionsBuilder } from '../../../../src/app/modules/database/index.ts';

const DOMAIN_TYPES = new Set<string>(Object.values(DomainType));

// The kit names entity types as literals; this holds them to the real
// DomainType values and to the entity metadata the service actually runs.
describe('adapters/database (event references)', () => {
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

    function typeOf(name: string): string {
        const base = name.replace(/Entity$/, '');

        return `${base.charAt(0).toLowerCase()}${base.slice(1)}`;
    }

    it('should map or exclude every foreign key of every entity', () => {
        const missing: string[] = [];
        let checked = 0;

        for (const metadata of dataSource.entityMetadatas) {
            const type = typeOf(metadata.name);

            for (const relation of metadata.manyToOneRelations) {
                const key = relation.joinColumns[0].propertyName;
                const target = typeOf(relation.inverseEntityMetadata.name);

                checked += 1;

                const mapped = EVENT_REFERENCE_KEYS[type]?.[key];
                const excluded = EVENT_REFERENCE_EXCLUDED_TYPE_KEYS[type]?.includes(key);

                if (mapped) {
                    expect(mapped, `${type}.${key}`).toEqual(target);
                } else if (!excluded) {
                    missing.push(`${type}.${key} -> ${target}`);
                }
            }
        }

        expect(checked).toBeGreaterThan(0);
        expect(missing).toEqual([]);
    });

    it('should name only existing properties', () => {
        const properties = (type: string): Set<string> => {
            const metadata = dataSource.entityMetadatas.find((m) => typeOf(m.name) === type);

            expect(metadata, `${type} is an entity`).toBeDefined();

            return new Set(metadata.columns.map((c) => c.propertyName));
        };

        for (const [type, keys] of Object.entries(EVENT_REFERENCE_KEYS)) {
            if (!DOMAIN_TYPES.has(type)) {
                continue;
            }

            const known = properties(type);

            for (const [key, target] of Object.entries(keys)) {
                expect(known.has(key), `${type}.${key}`).toBe(true);
                expect(DOMAIN_TYPES.has(target), `${type}.${key} -> ${target}`).toBe(true);
            }
        }

        for (const [type, keys] of Object.entries(EVENT_REFERENCE_EXCLUDED_TYPE_KEYS)) {
            if (!DOMAIN_TYPES.has(type)) {
                continue;
            }

            const known = properties(type);

            for (const key of keys) {
                expect(known.has(key), `${type}.${key}`).toBe(true);
            }
        }

        for (const [type, key] of Object.entries(EVENT_REALM_KEYS)) {
            if (!DOMAIN_TYPES.has(type)) {
                continue;
            }

            expect(properties(type).has(key), `${type}.${key}`).toBe(true);
        }
    });
});
