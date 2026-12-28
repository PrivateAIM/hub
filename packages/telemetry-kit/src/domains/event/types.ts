/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { QueryBuildInput, SchemaDescription } from '@rapiq/core';
import type { APIRequestOptions, IEntityAPISlim } from '../types';
import type { Realm } from '@authup/core-kit';
import type { ObjectDiff } from '@privateaim/kit';
import type { EventScope } from './constants';

/**
 * Append-only: events are an audit trail, so there is no `update`. The server
 * exposes no PATCH/POST `/events/:id` route and no EVENT_UPDATE permission —
 * `IEntityAPI` would have promised a method that always 404s.
 */
export interface IEventAPI extends IEntityAPISlim<Event, Partial<EventInput>> {
    /**
     * Grouped counts (`GET /events/@stats`).
     */
    getStats(query?: EventStatsQuery, options?: APIRequestOptions): Promise<EventStatsResponse>;
}

export type EventData = {
    diff?: ObjectDiff,
    [key: string]: any
};

/**
 * An entity an event touches, as a producer sends it.
 */
export type EventReferenceInput = {
    refType: string,
    refId: string,
};

/**
 * A stored reference: one row per entity an event touches.
 */
export type EventReference = EventReferenceInput & {
    id: string,
    eventId: string,
    event?: Event,
};

export type Event = {
    id: string;

    /**
     * domaine
     *
     * eg. analysis, node, analysisNode, ....
     *
     * Deliberately free-form: the vocabulary is the union of three sibling
     * kits' `DomainType`, and typing it here would make this Layer-0 package
     * depend on core-kit AND storage-kit. Every in-tree producer already passes
     * a `DomainType` member. authup makes the same call for the same reason.
     */
    refType: string;

    /**
     * eg. uuid
     */
    refId: string | null;

    /**
     * The producing subsystem. Closed vocabulary — see {@link EventScope}.
     */
    scope: `${EventScope}`;

    /**
     * eg. started, starting, finished, ...
     *
     * Deliberately free-form: the vocabulary is scope-relative — `DomainEventName`
     * under `entity`, a worker component event key under `builder` /
     * `synchronizer` — and those enums live in packages a Layer-0 kit cannot
     * import. Both producers are already narrow at their own call site.
     */
    name: string;

    /**
     *
     * { diff: { description: { next: "xxx", previous: "yyy" }, name {}}}
     */
    data: Record<string, any>;

    /**
     * default: false
     */
    expiring: boolean;

    // ------------------------------------------------------------------

    requestPath: string | null;

    requestMethod: string | null;

    requestIpAddress: string | null;

    requestUserAgent: string | null;

    // ------------------------------------------------------------------

    actorType: string | null;

    actorId: string | null;

    actorName: string | null;

    // ------------------------------------------------------------------

    realmId: Realm['id'] | null;

    /**
     * The entities the event touches, its own `refType`/`refId` first.
     * Present only when the read loads the relation.
     */
    references?: EventReference[];

    // ------------------------------------------------------------------

    expiresAt: string | null;

    createdAt: string;

    /**
     * Vestigial. Events are append-only — no update route, no EVENT_UPDATE
     * permission, no service method — so this always equals `createdAt`. Kept
     * only because the column ships in the released 1771519574696 migration.
     */
    updatedAt: string;
};

/**
 * What `EventValidator` accepts and returns: `references` carries no stored
 * row fields yet.
 */
export type EventInput = Omit<Event, 'references'> & {
    references?: EventReferenceInput[],
};

/**
 * A statistics read: the events to count (`filters`), the grouping (`groups`)
 * and the measure (`aggregates`, `count` only). With a
 * `bucket(createdAt, <unit>)` as the first group it counts over time and the
 * filter needs a lower bound on `createdAt`.
 */
export type EventStatsQuery = Pick<QueryBuildInput<Event>, 'filters' | 'groups' | 'aggregates'>;

/**
 * One group; `scope`, `name` and `refType` are present when the
 * query groups by them.
 */
export type EventStatsRow = {
    /**
     * The bucket start, an ISO instant in UTC. Absent without a bucket.
     */
    createdAt?: string,
    scope?: string,
    name?: string,
    refType?: string,
    count: number,
};

/**
 * `from`, `to` and `bucket` are absent when the query groups by no bucket.
 */
export type EventStatsMeta = {
    /**
     * The window start: the lower bound, snapped onto a bucket start.
     */
    from?: string,
    /**
     * The window end: the upper bound, else the instant of the read.
     */
    to?: string,
    bucket?: 'hour' | 'day' | 'month',
    /**
     * The events the filter admits, without its window when there is one.
     */
    total: number,
    /**
     * How long the service keeps an event, in days (0 = forever): a window
     * reaching back further is refused.
     */
    retentionDays: number,
    /**
     * The vocabulary this read decodes.
     */
    schema: SchemaDescription,
};

/**
 * Not the entity envelope: a row is not an entity. Only groups holding
 * events are listed, ordered by the bucket, if any, then by the other groups.
 */
export type EventStatsResponse = {
    data: EventStatsRow[],
    meta: EventStatsMeta,
};
