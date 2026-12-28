/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { ObjectLiteral } from '@privateaim/kit';
import { DomainEventName } from '@privateaim/kit';
import type {
    EntityEventContext,
    EntityEventDestinations,
    EntityEventDestinationsFn,
    IEntityEventPublisher,
} from '@privateaim/server-kit';
import type {
    EntityMetadata,
    EntitySubscriberInterface,
    InsertEvent,
    QueryRunner,
    RemoveEvent,
    TransactionCommitEvent,
    TransactionRollbackEvent,
    UpdateEvent,
} from 'typeorm';
import type { BaseSubscriberContext, SubscriberPendingEvent, SubscriberPublishPayload } from './types';

/**
 * Columns declared `select: false` are secret-bearing (today `registry.accountSecret`
 * and `registryProject.accountSecret`, the only two in the repo) and must never ride an
 * entity-event payload: `EntityEventSocketHandler` emits `data` verbatim into the
 * `/resources` rooms — joinable with REGISTRY_PROJECT_MANAGE, while the HTTP read of the
 * field requires REGISTRY_PROJECT_SECRET_READ or REGISTRY_MANAGE — and the telemetry `EntityEventHandler` persists a
 * scalar diff of it on an `events` row any EVENT_READ holder in any realm can list.
 *
 * Derived from entity metadata, so `select: false` stays the single declaration rather
 * than a second name list that can drift.
 */
function withoutHiddenColumns<T extends ObjectLiteral>(
    metadata: EntityMetadata | undefined,
    entity: T,
): T {
    if (!entity || !metadata) {
        return entity;
    }

    const hidden = metadata.columns.filter((column) => !column.isSelect);

    if (hidden.length === 0) {
        // keeps the copy — and its side effects — confined to secret-bearing entities
        return entity;
    }

    // a COPY, never `delete` on `event.entity`: the registry project link handler
    // keeps using the live entity's secret after the save that fires this hook
    const output = { ...entity };

    for (const column of hidden) {
        // Take the FIRST path segment, not the whole `propertyPath`. For a plain
        // column the two are identical. For an embedded column the path is dotted
        // (`profile.secret`) and the value lives nested, so `delete output['profile.secret']`
        // would remove nothing and leak it — while `propertyName` ('secret') would
        // delete an unrelated top-level key. Dropping the embedded ROOT is
        // deliberately over-broad and fail-closed: losing the non-secret siblings of
        // a hidden column from an event payload is acceptable, leaking the column is
        // not. Hub declares no embedded columns today, so this changes nothing yet.
        delete output[column.propertyPath.split('.')[0]];
    }

    return output;
}

export class BaseSubscriber<
    RECORD extends ObjectLiteral,
> implements EntitySubscriberInterface<RECORD> {
    private readonly destinations : EntityEventDestinations | EntityEventDestinationsFn<RECORD>;

    private readonly refType: string;

    private publisher?: IEntityEventPublisher;

    private eventContext?: () => EntityEventContext | undefined;

    /**
     * Events raised inside a transaction, per query runner, with the
     * transaction depth they were raised at. They are published once the
     * outermost transaction commits and dropped when the (savepoint)
     * transaction they belong to rolls back, so a consumer never learns of a
     * change that did not happen.
     */
    private readonly pending = new WeakMap<QueryRunner, SubscriberPendingEvent<RECORD>[]>();

    constructor(ctx: BaseSubscriberContext<RECORD>) {
        this.refType = ctx.refType;
        this.destinations = ctx.destinations;
        this.publisher = ctx.publisher;
        this.eventContext = ctx.eventContext;
    }

    setPublisher(publisher: IEntityEventPublisher) {
        this.publisher = publisher;
    }

    /**
     * Set where the actor and the request of an event come from. Without it
     * every event is one of the system.
     */
    setEventContext(eventContext: () => EntityEventContext | undefined) {
        this.eventContext = eventContext;
    }

    async afterInsert(event: InsertEvent<RECORD>): Promise<any> {
        await this.enqueue(event.queryRunner, {
            data: withoutHiddenColumns(event.metadata, event.entity),
            type: DomainEventName.CREATED,
        });
    }

    async afterUpdate(event: UpdateEvent<RECORD>): Promise<any> {
        await this.enqueue(event.queryRunner, {
            type: DomainEventName.UPDATED,
            data: withoutHiddenColumns(event.metadata, event.entity as RECORD),
            dataPrevious: event.databaseEntity ?
                withoutHiddenColumns(event.metadata, event.databaseEntity) :
                undefined,
        });
    }

    async beforeRemove(event: RemoveEvent<RECORD>): Promise<any> {
        if (event.entity) {
            await this.enqueue(event.queryRunner, {
                type: DomainEventName.DELETED,
                data: withoutHiddenColumns(event.metadata, event.entity as RECORD),
            });
        }
    }

    async afterTransactionCommit(event: TransactionCommitEvent): Promise<void> {
        const entries = this.pending.get(event.queryRunner);

        if (!entries) {
            return;
        }

        if (event.queryRunner.isTransactionActive) {
            // a savepoint was released: its events now belong to the
            // enclosing transaction
            const depth = readTransactionDepth(event.queryRunner);

            for (const entry of entries) {
                entry.depth = Math.min(entry.depth, depth);
            }

            return;
        }

        this.pending.delete(event.queryRunner);

        for (const entry of entries) {
            await this.publish(entry.payload);
        }
    }

    async afterTransactionRollback(event: TransactionRollbackEvent): Promise<void> {
        const entries = this.pending.get(event.queryRunner);

        if (!entries) {
            return;
        }

        const depth = event.queryRunner.isTransactionActive ?
            readTransactionDepth(event.queryRunner) :
            0;

        const kept = entries.filter((entry) => entry.depth <= depth);

        if (kept.length > 0) {
            this.pending.set(event.queryRunner, kept);
        } else {
            this.pending.delete(event.queryRunner);
        }
    }

    protected async enqueue(queryRunner: QueryRunner, input: Omit<SubscriberPublishPayload<RECORD>, 'metadata'>) {
        // Read now, not when the event is published: the commit may run
        // outside of the context of the write.
        const payload: SubscriberPublishPayload<RECORD> = { ...input, metadata: { ...this.eventContext?.() } };

        if (!queryRunner.isTransactionActive) {
            await this.publish(payload);

            return;
        }

        // A snapshot: TypeORM keeps mutating the entity after the hook (a
        // removed row loses its id), and the event goes out only at commit.
        const snapshot: SubscriberPublishPayload<RECORD> = {
            ...payload,
            data: { ...payload.data },
            ...(payload.dataPrevious ? { dataPrevious: { ...payload.dataPrevious } } : {}),
        };

        const entries = this.pending.get(queryRunner) ?? [];

        entries.push({ depth: readTransactionDepth(queryRunner), payload: snapshot });
        this.pending.set(queryRunner, entries);
    }

    async publish(payload: SubscriberPublishPayload<RECORD>) {
        if (!this.publisher) {
            return;
        }

        await this.publisher.safePublish({
            data: payload.data,
            dataPrevious: payload.dataPrevious,
            metadata: {
                refType: this.refType,
                refId: payload.data.id,

                event: payload.type,
                ...(payload.metadata ? payload.metadata : {}),
            },
            destinations: this.destinations,
        });
    }
}

/**
 * The nesting depth of the runner's open transaction (1 for the outermost,
 * one more per savepoint). TypeORM keeps it on every driver's query runner
 * without declaring it on the interface.
 */
function readTransactionDepth(queryRunner: QueryRunner): number {
    const depth: unknown = Reflect.get(queryRunner, 'transactionDepth');

    return typeof depth === 'number' ? depth : 1;
}
