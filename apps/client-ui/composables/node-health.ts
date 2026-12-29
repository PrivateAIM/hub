/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { getManyAll } from '@privateaim/core-http-kit';
import type { NodeComponent } from '@privateaim/core-kit';
import { NodeComponentName, NodeComponentStatus } from '@privateaim/core-kit';
import { ProcessStatus } from '@privateaim/kit';
import {
    and,
    eq,
    inArray,
} from '@rapiq/core';
import type { ComputedRef } from 'vue';
import { computed, ref, watch } from 'vue';
import { compareNodes, layoutNetwork, resolveNodeHealth } from '../components/dashboard/helpers';
import type { DashboardNode, NetworkLayout } from '../components/dashboard/types';
import { useDashboardRead } from './dashboard-read';
import type { NodeHealthOptions } from './types';

const PAGE_SIZE = 50;

/**
 * As many nodes as have their components on one page. Paging through more of
 * them could skip rows: the server has no unique order for components.
 */
const COMPONENT_NODES = Math.floor(PAGE_SIZE / Object.keys(NodeComponentName).length);

const RUNNING_STATUSES = [
    ProcessStatus.STARTING,
    ProcessStatus.STARTED,
    ProcessStatus.EXECUTING,
    ProcessStatus.STOPPING,
];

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
 * The visible nodes with what their components reported and what runs on them.
 *
 * Running executions and faulty components are read for all nodes, since they
 * decide which nodes come first. All components are read for the nodes shown.
 */
export function useNodeHealth(options: NodeHealthOptions) : {
    /** The nodes loaded so far, and the selected one if it is a later one. */
    nodes: ComputedRef<DashboardNode[]>,
    /** How many visible nodes there are. */
    total: ComputedRef<number | undefined>,
    /** How many of them `loadMore` can still add. */
    remaining: ComputedRef<number>,
    network: ComputedRef<NetworkLayout>,
    selected: ComputedRef<DashboardNode | undefined>,
    select: (id: string) => void,
    busy: ComputedRef<boolean>,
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

    let pages = 1;

    // only the latest load may go on
    let sequence = 0;

    const list = useDashboardRead({
        read: async () => {
            const read = (offset: number) => client.node.getMany({
                filters: { hidden: false },
                pagination: { limit: PAGE_SIZE, offset },
                sorts: { name: 'ASC' },
            });

            const responses = await Promise.all(
                Array.from({ length: pages }, (_el, index) => read(index * PAGE_SIZE)),
            );

            return {
                data: responses.flatMap((response) => response.data),
                total: responses[0]!.meta.total,
            };
        },
        realmId,
        reporter,
    });

    const faulty = useDashboardRead({
        read: () => getManyAll((pagination) => client.nodeComponent.getMany({
            filters: and(eq('status', NodeComponentStatus.ERROR), eq('node.hidden', false)),
            pagination,
            relations: ['node'],
            sorts: { createdAt: 'ASC' },
        })),
        realmId,
        reporter,
    });

    const running = useDashboardRead({
        read: () => getManyAll((pagination) => client.analysisNode.getMany({
            filters: and(inArray('executionStatus', RUNNING_STATUSES), eq('node.hidden', false)),
            pagination,
            relations: ['node'],
            sorts: { createdAt: 'ASC' },
        })),
        realmId,
        reporter,
    });

    const faultyByNode = computed(() => groupByNode(faulty.value.value));
    const runningByNode = computed(() => groupByNode(running.value.value));

    /** Every node known by now, with what the reads for all nodes say. */
    const known = computed(() => {
        const nodes = [
            ...(faulty.value.value ?? []).map((row) => row.node),
            ...(running.value.value ?? []).map((row) => row.node),
            ...(list.value.value?.data ?? []),
        ].filter((node) => !!node);

        return new Map(nodes.map((node) : [string, DashboardNode] => {
            const errors = faultyByNode.value.get(node.id) ?? [];

            return [node.id, {
                node,
                // without an error the components have to tell
                health: errors.length > 0 || !node.online ? resolveNodeHealth(node, errors) : undefined,
                running: runningByNode.value.get(node.id)?.length ?? 0,
            }];
        }));
    });

    const placeNodes = (nodes: Map<string, DashboardNode>) => layoutNetwork(
        Array.from(nodes.values()),
        undefined,
        Math.max(list.value.value?.total ?? 0, nodes.size),
    );

    const listNodes = (nodes: Map<string, DashboardNode>) => {
        const ids = new Set((list.value.value?.data ?? []).map((node) => node.id));

        if (selectedId.value) {
            ids.add(selectedId.value);
        }

        return [...ids].map((id) => nodes.get(id)).filter((entry) => !!entry);
    };

    const components = useDashboardRead({
        read: async () => {
            const ids = [...new Set([
                ...listNodes(known.value),
                ...placeNodes(known.value).nodes,
            ].map((entry) => entry.node.id))];

            const chunks : string[][] = [];

            for (let i = 0; i < ids.length; i += COMPONENT_NODES) {
                chunks.push(ids.slice(i, i + COMPONENT_NODES));
            }

            const rows = await Promise.all(chunks.map((chunk) => getManyAll((pagination) => client.nodeComponent.getMany({
                filters: inArray('nodeId', chunk),
                pagination,
                sorts: { name: 'ASC' },
            }))));

            const byNode = groupByNode<NodeComponent>(rows.flat());

            return new Map(ids.map((id) => [id, byNode.get(id) ?? []]));
        },
        realmId,
        reporter,
    });

    const entries = computed(() => new Map([...known.value].map(([id, entry]) : [string, DashboardNode] => {
        const rows = components.value.value?.get(id);

        return [id, rows ? {
            ...entry,
            components: rows,
            health: resolveNodeHealth(entry.node, rows),
        } : entry];
    })));

    watch(realmId, () => {
        pages = 1;
        selectedId.value = undefined;
    }, { flush: 'sync' });

    const load = async () => {
        sequence++;

        const current = sequence;

        await Promise.all([faulty.load(), list.load(), running.load()]);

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
    };

    const loadMore = async () => {
        pages++;

        await load();

        // a failed read kept the pages it had
        pages = Math.max(Math.ceil((list.value.value?.data.length ?? 0) / PAGE_SIZE), 1);
    };

    watch(realmId, load);

    return {
        busy: computed(() => list.busy.value || components.busy.value),
        forbidden: computed(() => list.forbidden.value),
        load,
        loadMore,
        network: computed(() => placeNodes(entries.value)),
        nodes: computed(() => listNodes(entries.value)),
        remaining: computed(() => (list.value.value ? list.value.value.total - list.value.value.data.length : 0)),
        select: (id) => {
            selectedId.value = id;
        },
        selected: computed(() => (selectedId.value ? entries.value.get(selectedId.value) : undefined)),
        total: computed(() => list.value.value?.total),
    };
}
