/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { createUUIDv7 } from '@authup/kit';
import type { EntitySubscriberInterface, InsertEvent, ObjectLiteral } from 'typeorm';
import { EventSubscriber } from 'typeorm';

/**
 * Mints every empty uuid primary key as a UUIDv7. typeorm broadcasts
 * beforeInsert for save() and for an insert() of plain objects, before it
 * generates a uuid itself, so every insert path passes here.
 *
 * The entities keep @PrimaryGeneratedColumn('uuid'): a plain uuid primary
 * column is varchar(255) on mysql instead of varchar(36), so every id column
 * would be migrated, and typeorm would stop installing uuid-ossp, which the
 * released postgres migrations call. A DataSource built without
 * DataSourceOptionsBuilder lacks this subscriber and falls back to v4.
 */
@EventSubscriber()
export class PrimaryKeySubscriber implements EntitySubscriberInterface {
    beforeInsert(event: InsertEvent<ObjectLiteral>): void {
        if (!event.entity) {
            return;
        }

        for (const column of event.metadata.primaryColumns) {
            if (column.type !== 'uuid') {
                continue;
            }

            if (!column.getEntityValue(event.entity)) {
                column.setEntityValue(event.entity, createUUIDv7());
            }
        }
    }
}
