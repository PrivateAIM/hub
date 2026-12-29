/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { getManyAll } from '@privateaim/core-http-kit';
import type { Ref } from 'vue';
import { computed, ref } from 'vue';
import type { ProjectNodeCandidate, ProjectNodeCandidatesOptions } from './types';

/**
 * The visible nodes that are not part of a project yet, searched by name or
 * realm. Both lists are read to their end: with a page of each, a node of a
 * later page would be offered although it is assigned.
 */
export function useProjectNodeCandidates(options: ProjectNodeCandidatesOptions) : {
    /** Every candidate, undefined until the first load succeeded. */
    items: Ref<ProjectNodeCandidate[] | undefined>,
    /** The candidates the search matches. */
    matches: Ref<ProjectNodeCandidate[]>,
    search: Ref<string>,
    busy: Ref<boolean>,
    load: () => Promise<void>,
} {
    const {
        client, 
        projectId, 
        readRealms, 
    } = options;

    const items = ref<ProjectNodeCandidate[]>();
    const search = ref('');
    const busy = ref(false);

    // only the latest load may write
    let sequence = 0;

    const read = async () : Promise<ProjectNodeCandidate[]> => {
        const [nodes, assigned, realms] = await Promise.all([
            getManyAll((pagination) => client.node.getMany({
                fields: ['id', 'name', 'type', 'realmId'],
                filters: { hidden: false },
                sorts: { name: 'ASC' },
                pagination,
            })),
            getManyAll((pagination) => client.projectNode.getMany({
                fields: ['id', 'nodeId'],
                filters: { projectId },
                pagination,
            })),
            // a node can be chosen without the name of its realm
            readRealms().catch(() => []),
        ]);

        const assignedIds = new Set(assigned.map((el) => el.nodeId));
        const realmNames = new Map(realms.map((el) => [el.id, el.displayName || el.name]));

        return nodes
            .filter((node) => !assignedIds.has(node.id))
            .map((node) => ({
                id: node.id,
                name: node.name,
                type: node.type,
                realm: node.realmId ? realmNames.get(node.realmId) : undefined,
            }));
    };

    const load = async () => {
        sequence++;

        const current = sequence;

        busy.value = true;

        try {
            const next = await read();

            if (current === sequence) {
                items.value = next;
            }
        } catch {
            // the candidates of the last load stay
        }

        if (current === sequence) {
            busy.value = false;
        }
    };

    const matches = computed(() => {
        const term = search.value.trim().toLowerCase();

        return (items.value ?? []).filter((item) => item.name.toLowerCase().includes(term) ||
            !!item.realm?.toLowerCase().includes(term));
    });

    return {
        busy,
        items,
        load,
        matches,
        search,
    };
}
