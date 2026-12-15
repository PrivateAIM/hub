/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { defineSchema } from '@rapiq/core';
import type { Event } from '@privateaim/telemetry-kit';
import { DomainType } from '@privateaim/telemetry-kit';
import { createTimestampFiltersGate } from '../../query/filters.ts';

/**
 * `indexes` declares the QUERY SURFACE, not the table (#1842): every sequence
 * is a leftmost prefix of a real `EventEntity` index (checked by
 * `assertSchemaMatchesEntity` in the parity spec), and every allowed filter or
 * sort key leads one of them, so the `indexed` policies can never reject a key
 * the allow-lists permit. The `(expiring, expiresAt)` retention-sweep index is
 * deliberately NOT declared — `expiring` is not queryable.
 *
 * `createdAt` is filterable under the range operators only
 * (`createTimestampFiltersGate`), cast as a `date` so the bind is a `Date` the
 * driver serializes (the column's transformer never applies to a WHERE bind).
 * Equality is refused: the stored precision differs per database. `updatedAt`
 * equals `createdAt` (events are append-only since #1866) and stays closed.
 * `references` is a to-many relation: a filter across it is a correlated
 * EXISTS, so `refType` and `refId` of one `and` match the same reference row
 * and an event with several references is listed (and counted) once.
 *
 * Sorts are `createdAt` only (authup event precedent): events are append-only
 * since #1866, so `updatedAt` always equals `createdAt` — a redundant
 * ordering. `expiresAt` is excluded for a different reason: it is not
 * `createdAt` plus a fixed window in general (an explicit publisher
 * `expiresAt`, or `expiring: false`, wins over the auto-stamped default, and
 * `EVENT_RETENTION_DAYS=0` disables the window entirely — see AGENTS.md item
 * 21), and no declared `indexes` sequence leads it, so allow-listing it would
 * fail the parity spec's leading-key invariant (#1842).
 * The `createdAt DESC` default is the soft-failure floor: sorts fail SOFT
 * (the whole parameter is silently replaced by the default), so without one
 * a dropped or no-longer-allowed sort key degrades to NO ordering at all —
 * non-deterministic offset pages — where with it degradation lands on
 * newest-first, which is also the admin events page's order.
 */
export const eventSchema = defineSchema<Event>({
    name: DomainType.EVENT,
    strict: true,
    indexes: [
        ['scope'],
        ['name', 'scope'],
        ['refType', 'refId'],
        ['refId'],
        ['realmId', 'createdAt'],
        ['createdAt'],
    ],
    schemaMapping: { references: DomainType.EVENT_REFERENCE },
    relations: { allowed: ['references'] },
    // a filter value is cast by its column's type, never guessed from its text. uuid
    // keys stay undeclared: a malformed id must keep answering 400 (sanitizeError).
    types: {
        scope: 'string',
        name: 'string',
        refType: 'string',
        refId: 'string',
        createdAt: 'date',
    },
    // Declared in full: a schema with a relation and no `fields` projects only the
    // sort key under `include`, and the page comes back empty. Every column of
    // `EventEntity` belongs here (the parity spec checks), none is permission-gated.
    fields: {
        default: [
            'id',
            'scope',
            'name',
            'refType',
            'refId',
            'data',
            'expiring',
            'requestPath',
            'requestMethod',
            'requestIpAddress',
            'requestUserAgent',
            'actorType',
            'actorId',
            'actorName',
            'realmId',
            'expiresAt',
            'createdAt',
            'updatedAt',
        ],
    },
    filters: {
        allowed: ['scope', 'name', 'refType', 'refId', 'realmId', 'createdAt'],
        indexed: true,
        validate: createTimestampFiltersGate(),
        // A value the cast cannot read (`createdAt` > 'garbage', `>a,<b`) answers 400. Dropped,
        // it decodes to `in []` before the gate sees it and returns an empty page as a success.
        throwOnFailure: true,
    },
    sorts: {
        allowed: ['createdAt'],
        default: { createdAt: 'DESC' },
        indexed: true,
    },
    // read by `GET /events/@stats` only: a decode that does not name these two parameters,
    // the list's included, leaves them unread.
    groups: {
        allowed: ['scope', 'name', 'refType'],
        functions: { bucket: { allowed: ['createdAt'] } },
    },
    aggregates: { functions: { count: {} } },
    pagination: { maxLimit: 50 },
});
