/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { defineSchema } from '@rapiq/core';
import type { MasterImage } from '@privateaim/core-kit';
import { DomainType } from '@privateaim/core-kit';

export const masterImageSchema = defineSchema<MasterImage>({
    name: DomainType.MASTER_IMAGE,
    strict: true,
    indexes: [
        ['id'],
        ['name'],
        ['path'],
        ['virtualPath'],
        ['groupVirtualPath'],
        ['buildStatus'],
        ['createdAt'],
        ['updatedAt'],
    ],
    // Explicit root projection governing the master-image list/detail response
    // shape. `include=masterImage` (analysis/project) hydrates the relation as a
    // full subtree regardless (rapiq beta.8). `commandArguments` is a json column,
    // projectable since rapiq beta.8 (tada5hi/rapiq#824).
    // a filter value is cast by its column's type, never guessed from its text. uuid
    // keys stay undeclared: a malformed id must keep answering 400 (sanitizeError).
    types: {
        name: 'string',
        path: 'string',
        virtualPath: 'string',
        groupVirtualPath: 'string',
        buildStatus: 'string',
    },
    fields: {
        default: [
            'id',
            'name',
            'path',
            'virtualPath',
            'groupVirtualPath',
            'command',
            'commandArguments',
            'buildStatus',
            'buildProgress',
            'buildHash',
            'buildSize',
            'createdAt',
            'updatedAt',
        ],
    },
    filters: {
        allowed: ['id', 'name', 'path', 'virtualPath', 'groupVirtualPath', 'buildStatus'],
        indexed: true,
    },
    // The allow-list was previously derived from the default (`['path']` only),
    // which silently ignored the `virtualPath` sort client-vue's FMasterImages
    // has been requesting all along — the explicit list makes it bind.
    sorts: {
        allowed: ['name', 'path', 'virtualPath', 'createdAt', 'updatedAt'],
        default: { path: 'ASC' },
        indexed: true,
    },
    pagination: { maxLimit: 50 },
});
