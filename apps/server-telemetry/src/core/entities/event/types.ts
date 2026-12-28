/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { 
    Event, 
    EventInput, 
    EventStatsMeta, 
    EventStatsRow, 
} from '@privateaim/telemetry-kit';
import type {
    ActorContext,
    IStatsCache,
    IStatsRepository,
    IStatsService,
} from '@privateaim/server-kit';
import type { EntityRepositoryFindManyResult, IEntityRepository } from 'repoly';

export type EventDeleteExpiredOptions = {
    /**
     * Rows removed per statement. Defaults to
     * EVENT_RETENTION_SWEEP_BATCH_SIZE, which anything that is not a positive
     * safe integer also falls back to.
     */
    batchSize?: number,
};

export interface IEventRepository extends IEntityRepository<Event>, IStatsRepository {
    /**
     * Takes the validated input: its references carry no row fields yet.
     */
    create(data: Partial<EventInput>): Event;

    validateRelations(data: Partial<EventInput>): Promise<void>;

    /**
     * Retention sweep: drop every expiring row whose expiresAt lies before the
     * given instant (non-expiring rows are kept forever). Returns the number of
     * removed rows. Removal is batched (see EVENT_RETENTION_SWEEP_BATCH_SIZE).
     */
    deleteExpired(now: string, options?: EventDeleteExpiredOptions): Promise<number>;
}

export interface IEventService {
    getMany(query: Record<string, any>, actor: ActorContext): Promise<EntityRepositoryFindManyResult<Event>>;
    getOne(id: string, actor: ActorContext, query?: Record<string, any>): Promise<Event>;
    create(data: Partial<EventInput>, actor: ActorContext): Promise<Event>;
    delete(id: string, actor: ActorContext): Promise<Event>;
}

export type EventStatsServiceContext = {
    repository: IStatsRepository,
    /**
     * `EVENT_RETENTION_DAYS`, 0 = forever.
     */
    retentionDays: number,
    /**
     * Defaults to an `LruStatsCache`.
     */
    cache?: IStatsCache,
    now?: () => Date,
};

export interface IEventStatsService extends IStatsService<
    Pick<EventStatsRow, 'scope' | 'name' | 'refType'>,
    Pick<EventStatsMeta, 'retentionDays'>
> {}
