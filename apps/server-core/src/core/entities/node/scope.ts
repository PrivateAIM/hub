/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { PermissionName } from '@privateaim/kit';
import type { ActorContext, ReadScope } from '@privateaim/server-kit';
import { scopeReadQuery } from '@privateaim/server-kit';
import type { IQuery, Schema } from '@rapiq/core';
import { nodeSchema } from './schema.ts';

/**
 * Nodes are a global catalog: any one of these grants reads every node, in
 * every realm. The grant is checked, but results are not narrowed by realm.
 */
export const NODE_READ_PERMISSIONS = [
    PermissionName.NODE_READ,
    PermissionName.NODE_CREATE,
    PermissionName.NODE_UPDATE,
    PermissionName.NODE_DELETE,
];

/** The read scope of nodes and of what belongs to one, for list and statistic alike. */
export function scopeNodeRead(
    query: IQuery,
    actor: ActorContext,
    schema: Schema<any> = nodeSchema,
): Promise<ReadScope> {
    return scopeReadQuery(query, actor, {
        names: NODE_READ_PERMISSIONS,
        schema,
        compile: false,
    });
}
