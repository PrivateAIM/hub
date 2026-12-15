/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { DomainType } from '@privateaim/core-kit';
import { DomainType as StorageDomainType } from '@privateaim/storage-kit';
import {
    EVENT_REALM_KEYS,
    EVENT_REFERENCE_EXCLUDED_TYPE_KEYS,
    EVENT_REFERENCE_KEYS,
} from '@privateaim/server-telemetry-kit';
import { collectEventReferenceViolations, toMetadataOnlyDataSourceOptions } from '@privateaim/server-test-kit';
import { DataSource } from 'typeorm';
import {
    afterAll,
    beforeAll,
    describe,
    expect,
    it,
} from 'vitest';
import { DataSourceOptionsBuilder } from '../../../../src/app/modules/database/index.ts';

// The kit names entity types as literals; this holds them to the DomainType
// values and to the entity metadata the service actually runs.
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

    it('should map or exclude every foreign key and name only existing properties', () => {
        expect(collectEventReferenceViolations(dataSource, {
            ownTypes: Object.values(DomainType),
            // a type of neither service is a typo, e.g. in EVENT_REALM_KEYS
            knownTypes: [...Object.values(DomainType), ...Object.values(StorageDomainType)],
            referenceKeys: EVENT_REFERENCE_KEYS,
            excludedTypeKeys: EVENT_REFERENCE_EXCLUDED_TYPE_KEYS,
            realmKeys: EVENT_REALM_KEYS,
        })).toEqual([]);
    });
});
