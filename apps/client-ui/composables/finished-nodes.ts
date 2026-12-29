/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { injectCoreHTTPClient } from '@privateaim/client-vue';
import { getManyAll } from '@privateaim/core-http-kit';
import type { Analysis, AnalysisNode } from '@privateaim/core-kit';
import { ProcessStatus } from '@privateaim/kit';
import { and, eq, inArray } from '@rapiq/core';
import { onMounted, shallowRef, watch } from 'vue';

export function countFinishedNodes(rows: Pick<AnalysisNode, 'analysisId'>[]) : Map<string, number> {
    const output = new Map<string, number>();

    for (const { analysisId } of rows) {
        output.set(analysisId, (output.get(analysisId) ?? 0) + 1);
    }

    return output;
}

/**
 * How many nodes finished each analysis of a table page, read with one request
 * whenever `rows` returns another array. The number is `undefined` until it is
 * known; a failed read keeps the last ones.
 */
export function useFinishedNodes(
    rows: () => Pick<Analysis, 'id'>[] | undefined,
) : (analysisId: string) => number | undefined {
    const api = injectCoreHTTPClient();
    const counts = shallowRef(new Map<string, number>());

    // only the latest page may write
    let sequence = 0;

    const load = async () => {
        sequence++;

        const current = sequence;
        const ids = (rows() ?? []).map((row) => row.id);

        if (ids.length === 0) {
            return;
        }

        try {
            // the id too: rows without their key could be merged into one
            const nodes = await getManyAll((pagination) => api.analysisNode.getMany({
                fields: ['id', 'analysisId'],
                filters: and(inArray('analysisId', ids), eq('executionStatus', ProcessStatus.EXECUTED)),
                sorts: { createdAt: 'ASC' },
                pagination,
            }));

            if (current === sequence) {
                const finished = countFinishedNodes(nodes);

                counts.value = new Map(ids.map((id) => [id, finished.get(id) ?? 0]));
            }
        } catch {
            // the table shows only how many nodes there are
        }
    };

    onMounted(() => {
        watch(rows, load, { immediate: true });
    });

    return (analysisId) => counts.value.get(analysisId);
}
