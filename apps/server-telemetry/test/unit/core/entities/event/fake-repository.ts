/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { Event } from '@privateaim/telemetry-kit';
import { FakeEntityRepository } from '@privateaim/server-test-kit';
import { applyGroupedQuery } from '@rapiq/adapter-memory';
import type { IQuery } from '@rapiq/core';
import type { EventDeleteExpiredOptions, IEventRepository } from '../../../../../src/core/entities/index.ts';

export type FakeEventRow = Pick<Event, 'id' | 'expiring' | 'expiresAt'>;

/**
 * In-memory {@see IEventRepository}. The retention sweep holds its own rows
 * so `deleteExpired` can be exercised without a database, and records every
 * call so the cleaner's delegation can be asserted. The grouped read runs over
 * the seeded entities through rapiq's in-memory adapter.
 */
export class FakeEventRepository extends FakeEntityRepository<Event> implements IEventRepository {
    expiringRows: FakeEventRow[] = [];

    readonly deleteExpiredCalls: { now: string, options?: EventDeleteExpiredOptions }[] = [];

    readonly aggregateCalls: IQuery[] = [];

    readonly countCalls: IQuery[] = [];

    async aggregate(query: IQuery): Promise<Record<string, unknown>[]> {
        this.aggregateCalls.push(query);

        return applyGroupedQuery(query, this.getAll()).data;
    }

    async count(query: IQuery): Promise<number> {
        this.countCalls.push(query);

        const { meta } = await this.findMany(query);

        return meta.total;
    }

    async deleteExpired(now: string, options?: EventDeleteExpiredOptions): Promise<number> {
        this.deleteExpiredCalls.push({ now, options });

        const before = this.expiringRows.length;

        this.expiringRows = this.expiringRows.filter(
            (row) => !(row.expiring && row.expiresAt !== null && row.expiresAt < now),
        );

        return before - this.expiringRows.length;
    }
}
