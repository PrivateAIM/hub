/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { DomainType } from '@privateaim/core-kit';
import { DomainType as StorageDomainType } from '@privateaim/storage-kit';
import { buildEnumOptions } from './filter';

/**
 * The record types an event may reference: the entities of core and
 * storage, without the realtime channel names (`…In` / `…Out`).
 */
export const EVENT_REF_TYPES: string[] = [
    ...Object.values(DomainType).filter((value) => !/(In|Out)$/.test(value)),
    ...Object.values(StorageDomainType),
];

export const EVENT_REF_TYPE_OPTIONS = buildEnumOptions(Object.fromEntries(EVENT_REF_TYPES.map((value) => [value, value])));

/** The page of a referenced record, for the record types that have one. */
export function buildEventRecordLink(type: string, id: string | null | undefined) : string | undefined {
    if (!id) {
        return undefined;
    }

    switch (type) {
        case DomainType.ANALYSIS:
            return `/analyses/${id}`;
        case DomainType.PROJECT:
            return `/projects/${id}`;
        case DomainType.NODE:
            return `/admin/nodes/${id}`;
        case DomainType.MASTER_IMAGE:
            return `/admin/master-images/${id}`;
        case DomainType.REGISTRY:
            return `/admin/registry/${id}`;
        default:
            return undefined;
    }
}

/** The first characters of an id, for a column too narrow for all of it. */
export function shortenId(id: string) : string {
    return id.length > 8 ? `${id.slice(0, 8)}…` : id;
}
