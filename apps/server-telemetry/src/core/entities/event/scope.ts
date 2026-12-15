/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { PermissionName } from '@privateaim/kit';
import type { ActorContext, ReadScope } from '@privateaim/server-kit';
import { scopeReadQuery } from '@privateaim/server-kit';
import type { IQuery } from '@rapiq/core';
import { eventSchema } from './schema.ts';

/** EVENT_DELETE implies read: a delete-only role must still list what it can delete. */
const READ_PERMISSIONS = [
    PermissionName.EVENT_READ,
    PermissionName.EVENT_DELETE,
];

/**
 * The read scope of events, for list, record and statistic alike: pre-gated
 * on a read permission and narrowed to what the caller's grant reaches.
 */
export function scopeEventRead(query: IQuery, actor: ActorContext): Promise<ReadScope> {
    return scopeReadQuery(query, actor, { names: READ_PERMISSIONS, schema: eventSchema });
}
