/*
 * Copyright (c) 2025.
 *  Author Peter Placzek (tada5hi)
 *  For the full copyright and license information,
 *  view the LICENSE file that was distributed with this source code.
 */

import type { EntityEventHandlerContext, IEventPublisher  } from './types.ts';

import { buildEventReferences, pickEventRealm } from './references.ts';

import { isEqual } from 'smob';
import type { EntityEventHandleOptions, IEntityEventHandler, Logger } from '@privateaim/server-kit';
import type { EventData, EventInput } from '@privateaim/telemetry-kit';
import { DomainType, EVENT_DATA_SECRET_KEY_REGEX } from '@privateaim/telemetry-kit';
import type { ObjectDiff, ObjectLiteral } from '@privateaim/kit';
import { DomainEventName, isObject } from '@privateaim/kit';

/**
 * Entity timestamp properties, excluded from an update diff so a save does not
 * register as a change on every entity view. Complete as of plan 017: these are
 * the only `*At` properties across every entity in every service.
 *
 * An explicit set rather than an `endsWith('At')` suffix test, deliberately. The
 * suffix form would auto-cover a future timestamp, but it would also silently
 * drop any non-timestamp property whose name happens to end in `At` from the
 * audit trail — a quiet gap. This way a new timestamp column shows up as diff
 * noise until it is added here, which is visible and cheap to fix.
 *
 * **Adding a timestamp column? Add it here too.**
 */
const TIMESTAMP_KEYS = new Set<string>(['createdAt', 'updatedAt', 'expiresAt']);



export class EntityEventHandler implements IEntityEventHandler {
    protected eventComponentDispatcher?: IEventPublisher;

    protected logger?: Logger;

    constructor(ctx: EntityEventHandlerContext = {}) {
        this.eventComponentDispatcher = ctx.eventComponentDispatcher;
        this.logger = ctx.logger;
    }

    async handle(ctx: EntityEventHandleOptions): Promise<void> {
        if (ctx.metadata.refType === DomainType.EVENT) {
            return;
        }

        const entity : Partial<EventInput> = {
            refType: ctx.metadata.refType,

            name: ctx.metadata.event,
            scope: 'entity',

            // retention is stamped at ingest by server-telemetry (EVENT_RETENTION_DAYS).
        };

        if (ctx.metadata.refId) {
            entity.refId = ctx.metadata.refId;
        }

        // The audited row's realm owns the event, so event reads can be
        // realm-scoped. Rows without one (master images, …) stay realm-less.
        const realmId = pickEventRealm(ctx.metadata.refType, ctx.data, ctx.dataPrevious);

        if (realmId) {
            entity.realmId = realmId;
        }

        // Both sides of a junction row, so its events show under either.
        const references = buildEventReferences(ctx.metadata.refType, ctx.data, ctx.dataPrevious);

        if (references.length > 0) {
            entity.references = references;
        }

        const keys : (keyof EventInput)[] = [
            'actorId',
            'actorType',
            'actorName',
            'requestPath',
            'requestMethod',
            'requestIpAddress',
            'requestUserAgent',
        ];

        for (const key of keys) {
            if (ctx.metadata[key]) {
                (entity as ObjectLiteral)[key] = ctx.metadata[key];
            }
        }

        const data : EventData = {};

        if (
            ctx.metadata.event === DomainEventName.UPDATED &&
            ctx.dataPrevious
        ) {
            const diff : ObjectDiff = {};
            const keys = Object.keys(ctx.data);

            for (const key of keys) {
                // skip date changes. An explicit set rather than a suffix test:
                // the previous `key.endsWith('_at')` silently matched nothing
                // once the properties became camelCase, so every update event
                // started carrying timestamp churn in its diff.
                const timestamp = TIMESTAMP_KEYS.has(key);

                // Never audit a credential. `ctx.data` is the incoming save
                // payload, so a `select: false` column such as
                // `registry.accountSecret` IS present here while
                // `ctx.dataPrevious` (loaded from the database without
                // select:false columns) is NOT — the value therefore always
                // compares as changed and would always be recorded.
                const secret = EVENT_DATA_SECRET_KEY_REGEX.test(key);
                const value = ctx.data[key];

                if (timestamp || secret || isObject(value) || Array.isArray(value)) {
                    continue;
                }

                const next = value;
                const previous = ctx.dataPrevious[key];

                if (!isEqual(next, previous)) {
                    diff[key] = {
                        next,
                        previous,
                    };
                }
            }

            data.diff = diff;
        }

        entity.data = data;

        if (this.eventComponentDispatcher) {
            await this.eventComponentDispatcher.dispatchCreate(entity);

            return;
        }

        if (this.logger) {
            this.logger.debug('Event service is not available to publish events.');
        }
    }
}
