/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { getManyAll } from '@privateaim/core-http-kit';
import type { Node, NodeComponent } from '@privateaim/core-kit';
import { NodeComponentName, NodeComponentStatus } from '@privateaim/core-kit';
import {
    and,
    eq,
    inArray,
} from '@rapiq/core';
import type { ComputedRef, Ref } from 'vue';
import {
    computed,
    ref,
    shallowRef,
    watch,
} from 'vue';
import { compareNodes, resolveNodeHealth } from '../../../components/dashboard/helpers';
import type { DashboardNode } from '../../../components/dashboard/types';
import { useDashboardRead } from '../../dashboard/read';
import type { NodeHealthOptions } from './types';

const PAGE_SIZE = 50;

/**
 * As many nodes as have their components on one page. Paging through more of
 * them could skip rows: the server has no unique order for components.
 */
const COMPONENT_NODES = Math.floor(PAGE_SIZE / Object.keys(NodeComponentName).length);

function groupByNode<T extends { nodeId: string }>(rows: T[] | undefined) : Map<string, T[]> {
    const output = new Map<string, T[]>();

    for (const row of rows ?? []) {
        const group = output.get(row.nodeId);

        if (group) {
            group.push(row);
        } else {
            output.set(row.nodeId, [row]);
        }
    }

    return output;
}

/**
 * The visible nodes with what their components reported.
 *
 * Faulty components are read for all nodes, since they decide which node opens
 * first. All components are read for the nodes shown.
 */
export function useNodeHealth(options: NodeHealthOptions) : {
    /** The nodes loaded so far, and the selected one if it is a later one. */
    nodes: ComputedRef<DashboardNode[]>,
    /** How many visible nodes there are. */
    total: ComputedRef<number | undefined>,
    /** How many of them are online. */
    online: Ref<number | undefined>,
    /** How many of them `loadMore` can still add. */
    remaining: ComputedRef<number>,
    selected: ComputedRef<DashboardNode | undefined>,
    select: (id: string) => void,
    /** Whether a load is under way, from its first read to its last. */
    busy: Ref<boolean>,
    /** Whether the nodes could not be read. */
    failed: ComputedRef<boolean>,
    forbidden: ComputedRef<boolean>,
    load: () => Promise<void>,
    loadMore: () => Promise<void>,
} {
    const {
        client, 
        realmId, 
        reporter, 
    } = options;

    const selectedId = ref<string>();
    const busy = ref(false);

    let pages = 1;

    // only the latest load may go on
    let sequence = 0;

    const list = useDashboardRead({
        read: async (_realm, assertCurrent) => {
            const read = (offset: number) => client.node.getMany({
                filters: { hidden: false },
                pagination: { limit: PAGE_SIZE, offset },
                sorts: { name: 'ASC' },
            });

            try {
                const responses = await Promise.all(
                    Array.from({ length: pages }, (_el, index) => read(index * PAGE_SIZE)),
                );

                return {
                    data: responses.flatMap((response) => response.data),
                    total: responses[0]!.meta.total,
                };
            } catch (e) {
                assertCurrent();

                // the pages of before stay, so `loadMore` tries the same one again
                pages = Math.max(Math.ceil((list.value.value?.data.length ?? 0) / PAGE_SIZE), 1);

                throw e;
            }
        },
        realmId,
        reporter,
    });

    const online = useDashboardRead({
        read: async () => {
            const { meta } = await client.node.getMany({
                filters: { hidden: false, online: true },
                pagination: { limit: 1 },
            });

            return meta.total;
        },
        realmId,
        reporter,
    });

    const faulty = useDashboardRead({
        read: (_realm, assertCurrent) => getManyAll((pagination) => {
            assertCurrent();

            return client.nodeComponent.getMany({
                filters: and(eq('status', NodeComponentStatus.ERROR), eq('node.hidden', false)),
                pagination,
                relations: ['node'],
                sorts: { createdAt: 'ASC' },
            });
        }),
        realmId,
        reporter,
    });

    const faultyByNode = computed(() => groupByNode(faulty.value.value));

    const listed = computed(() => [
        ...(faulty.value.value ?? []).map((row) => row.node),
        ...(list.value.value?.data ?? []),
    ].filter((node) => !!node));

    const findListed = (id: string | undefined) => listed.value.find((node) => node.id === id);

    // The selected node as last read: one of a later page is listed only while
    // it has an error.
    const kept = shallowRef<Node>();

    watch(() => findListed(selectedId.value), (node) => {
        kept.value = node ?? kept.value;
    }, { flush: 'sync' });

    const lone = useDashboardRead({
        read: async (_realm, assertCurrent) => {
            const id = selectedId.value;

            if (!id || findListed(id)) {
                return;
            }

            const { data } = await client.node.getMany({
                filters: { id, hidden: false },
                pagination: { limit: 1 },
            });

            assertCurrent();

            if (id === selectedId.value) {
                kept.value = data[0];
            }
        },
        realmId,
        reporter,
    });

    /** Every node known by now, with what the read for all nodes says. */
    const known = computed(() => {
        const nodes = [...listed.value];

        if (kept.value && kept.value.id === selectedId.value && !findListed(kept.value.id)) {
            nodes.push(kept.value);
        }

        return new Map(nodes.map((node) : [string, DashboardNode] => {
            const errors = faultyByNode.value.get(node.id) ?? [];

            return [node.id, {
                node,
                // without an error the components have to tell
                health: errors.length > 0 || !node.online ? resolveNodeHealth(node, errors) : undefined,
            }];
        }));
    });

    const listNodes = (nodes: Map<string, DashboardNode>) => {
        const ids = new Set((list.value.value?.data ?? []).map((node) => node.id));

        if (selectedId.value) {
            ids.add(selectedId.value);
        }

        return [...ids].map((id) => nodes.get(id)).filter((entry) => !!entry);
    };

    const components = useDashboardRead({
        read: async (_realm, assertCurrent) => {
            const ids = listNodes(known.value).map((entry) => entry.node.id);

            const chunks : string[][] = [];

            for (let i = 0; i < ids.length; i += COMPONENT_NODES) {
                chunks.push(ids.slice(i, i + COMPONENT_NODES));
            }

            const rows = await Promise.all(chunks.map((chunk) => getManyAll((pagination) => {
                assertCurrent();

                return client.nodeComponent.getMany({
                    filters: inArray('nodeId', chunk),
                    pagination,
                    sorts: { name: 'ASC' },
                });
            })));

            const byNode = groupByNode<NodeComponent>(rows.flat());

            return new Map(ids.map((id) => [id, byNode.get(id) ?? []]));
        },
        realmId,
        reporter,
    });

    const entries = computed(() => new Map([...known.value].map(([id, entry]) : [string, DashboardNode] => {
        const rows = components.value.value?.get(id);

        if (!rows) {
            return [id, entry];
        }

        // rows kept from before must not hide an error reported since
        const isOutdated = components.failed.value && !faulty.failed.value;
        const health = resolveNodeHealth(entry.node, rows);

        // nor tell one that is gone
        if (isOutdated && !entry.health && health.state === 'error') {
            return [id, entry];
        }

        return [id, {
            ...entry,
            components: rows,
            health: (isOutdated && entry.health) || health,
        }];
    })));

    watch(realmId, () => {
        pages = 1;
        selectedId.value = undefined;
        kept.value = undefined;
    }, { flush: 'sync' });

    const load = async () => {
        sequence++;

        const current = sequence;

        // for the whole load: a tile may wait for any of the reads
        busy.value = true;

        await Promise.all([faulty.load(), list.load(), online.load()]);

        if (current !== sequence) {
            return;
        }

        await lone.load();

        if (current !== sequence) {
            return;
        }

        if (!selectedId.value || !known.value.has(selectedId.value)) {
            const first = Array.from(known.value.values())
                .filter((entry) => entry.health?.state === 'error')
                .sort(compareNodes)[0];

            selectedId.value = first?.node.id ?? list.value.value?.data[0]?.id;
        }

        await components.load();

        if (current === sequence) {
            busy.value = false;
        }
    };

    const loadMore = async () => {
        pages++;

        await load();
    };

    watch(realmId, load);

    return {
        busy,
        failed: computed(() => list.failed.value),
        forbidden: computed(() => list.forbidden.value),
        load,
        loadMore,
        nodes: computed(() => listNodes(entries.value)),
        online: online.value,
        remaining: computed(() => (list.value.value ? list.value.value.total - list.value.value.data.length : 0)),
        select: (id) => {
            selectedId.value = id;
        },
        selected: computed(() => (selectedId.value ? entries.value.get(selectedId.value) : undefined)),
        total: computed(() => list.value.value?.total),
    };
}
