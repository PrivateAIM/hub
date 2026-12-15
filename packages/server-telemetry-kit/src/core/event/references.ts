/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { EventReferenceInput } from '@privateaim/telemetry-kit';
import { isObject } from '@privateaim/kit';

/**
 * Foreign-key property of an audited row -> the entity type it points at.
 * A write to the row is findable under each of them. The type names are
 * literals: this kit depends on neither core-kit nor storage-kit, and the
 * completeness specs of server-core and server-storage hold them to the real
 * entity metadata.
 *
 * Deliberately unmapped: the storage ids (`bucketId`, `bucketFileId`) of
 * `analysisBucket` and `analysisBucketFile`. The analysis and its bucket find
 * these events, and file events are too frequent to double their rows.
 */
export const EVENT_REFERENCE_KEYS : Record<string, Record<string, string>> = {
    projectNode: { projectId: 'project', nodeId: 'node' },
    analysisNode: { analysisId: 'analysis', nodeId: 'node' },
    analysisNodeEvent: { analysisId: 'analysis', nodeId: 'node' },
    analysisBucket: { analysisId: 'analysis' },
    analysisBucketFile: { analysisId: 'analysis', analysisBucketId: 'analysisBucket' },
    analysis: { projectId: 'project' },
    registryProject: { registryId: 'registry' },
    nodeComponent: { nodeId: 'node' },
    bucketFile: { bucketId: 'bucket' },
};

/**
 * Foreign keys left unmapped on one entity type: configuration, not activity.
 */
export const EVENT_REFERENCE_EXCLUDED_TYPE_KEYS : Record<string, string[]> = {
    node: ['registryId', 'registryProjectId'],
    analysis: ['registryId', 'masterImageId'],
    project: ['masterImageId'],
};

/**
 * Property holding the realm that owns an event. A junction row has no
 * `realmId` of its own, so it carries its owner's: the project's for a project
 * node, the analysis' for an analysis node.
 */
export const EVENT_REALM_KEYS : Record<string, string> = {
    projectNode: 'projectRealmId',
    analysisNode: 'analysisRealmId',
    analysisNodeEvent: 'analysisRealmId',
};

const EVENT_REALM_DEFAULT_KEY = 'realmId';

type EventRow = Record<string, unknown> | null | undefined;

function pickString(rows: EventRow[], key: string): string | undefined {
    for (const row of rows) {
        if (isObject(row) && typeof row[key] === 'string' && row[key] !== '') {
            return row[key] as string;
        }
    }

    return undefined;
}

/**
 * One reference per mapped foreign key, each read from the first row carrying
 * it, so a delete (which publishes a row stripped of its keys) falls back to
 * the previous one. The audited row itself is not included: ingest adds it.
 */
export function buildEventReferences(type: string, ...rows: EventRow[]): EventReferenceInput[] {
    const references : EventReferenceInput[] = [];

    for (const [key, refType] of Object.entries(EVENT_REFERENCE_KEYS[type] ?? {})) {
        const refId = pickString(rows, key);

        if (refId) {
            references.push({ refType, refId });
        }
    }

    return references;
}

/**
 * The realm owning an event of `type`. The first row whose key is not
 * undefined decides, even with null (a save that clears the realm); a missing
 * or undefined key falls back to the next row.
 */
export function pickEventRealm(type: string, ...rows: EventRow[]): string | undefined {
    const key = EVENT_REALM_KEYS[type] ?? EVENT_REALM_DEFAULT_KEY;

    for (const row of rows) {
        if (isObject(row) && row[key] !== undefined) {
            return typeof row[key] === 'string' && row[key] !== '' ? row[key] as string : undefined;
        }
    }

    return undefined;
}
