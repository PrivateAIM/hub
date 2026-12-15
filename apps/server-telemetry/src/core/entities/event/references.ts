/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { EventReferenceInput } from '@privateaim/telemetry-kit';

/**
 * The references to store: the event's own `refType`/`refId` first, then the
 * ones the producer sent, each pair once. An event without a `refId` has no
 * own reference. Both write paths call it after validation, so events of
 * producers that send no references are findable by the entity they concern.
 */
export function withOwnReference(
    references: EventReferenceInput[] | undefined,
    event: { refType: string, refId?: string | null },
): EventReferenceInput[] {
    const output: EventReferenceInput[] = [];
    const seen = new Set<string>();

    const candidates = event.refId ?
        [{ refType: event.refType, refId: event.refId }, ...(references ?? [])] :
        (references ?? []);

    for (const candidate of candidates) {
        const key = `${candidate.refType}\0${candidate.refId}`;

        if (seen.has(key)) {
            continue;
        }

        seen.add(key);
        output.push({ refType: candidate.refType, refId: candidate.refId });
    }

    return output;
}
