/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { describe, expect, it } from 'vitest';
import {
    buildAnalysisSeries,
    buildBucketAxis,
    countProjectStates,
    layoutNetwork,
    resolveNodeHealth,
    resolveProjectState,
} from '../../components/dashboard/helpers';
import type { DashboardNode } from '../../components/dashboard/types';

const NOW = new Date('2026-12-29T14:35:10.500Z');

const buildNode = (
    name: string,
    input: {
        errors?: number, 
        online?: boolean, 
        running?: number 
    } = {},
) : DashboardNode => {
    const node = {
        id: name,
        name,
        online: input.online ?? true,
        type: 'default' as const,
    };

    return {
        node,
        health: resolveNodeHealth(node, [
            { status: 'ok' },
            ...Array.from({ length: input.errors ?? 0 }, () => ({ status: 'error' as const })),
        ]),
        running: input.running ?? 0,
    };
};

describe('buildBucketAxis', () => {
    it.each([
        ['24h', 24, '2026-12-28T15:00:00.000Z', '2026-12-29T14:00:00.000Z'],
        ['7d', 7, '2026-12-23T00:00:00.000Z', '2026-12-29T00:00:00.000Z'],
        ['30d', 30, '2026-11-30T00:00:00.000Z', '2026-12-29T00:00:00.000Z'],
        ['90d', 90, '2026-10-01T00:00:00.000Z', '2026-12-29T00:00:00.000Z'],
    ] as const)('should list every bucket of %s in UTC', (window, length, first, last) => {
        const axis = buildBucketAxis(window, NOW);

        expect(axis).toHaveLength(length);
        expect(axis[0]).toBe(first);
        expect(axis.at(-1)).toBe(last);
        expect(new Set(axis).size).toBe(length);
    });
});

describe('buildAnalysisSeries', () => {
    it('should count by state and fill empty buckets with zero', () => {
        const axis = buildBucketAxis('7d', NOW);

        const series = buildAnalysisSeries(axis, [
            {
                createdAt: axis[1], 
                executionStatus: 'executed', 
                count: 2, 
            },
            {
                createdAt: axis[1], 
                executionStatus: 'executing', 
                count: 1, 
            },
            {
                createdAt: axis[1], 
                buildStatus: 'starting', 
                count: 3, 
            },
            {
                createdAt: axis[6], 
                buildStatus: 'failed', 
                count: 1, 
            },
            {
                createdAt: axis[6], 
                buildStatus: null, 
                count: 4, 
            },
            // outside of the axis
            {
                createdAt: '2026-01-01T00:00:00.000Z', 
                buildStatus: null, 
                count: 9, 
            },
        ]);

        expect(series).toEqual({
            finished: [0, 2, 0, 0, 0, 0, 0],
            progress: [0, 4, 0, 0, 0, 0, 0],
            failed: [0, 0, 0, 0, 0, 0, 1],
            waiting: [0, 0, 0, 0, 0, 0, 4],
        });
    });
});

describe('resolveProjectState', () => {
    it.each([
        [2, 3, 'active'],
        // the nodes were removed later
        [1, 0, 'active'],
        [0, 0, 'nodeless'],
        [0, 3, 'idle'],
    ] as const)('should read %i analyses on %i nodes as %s', (analyses, nodes, state) => {
        expect(resolveProjectState({ analyses, nodes })).toBe(state);
    });

    it('should count the states', () => {
        expect(countProjectStates([
            { analyses: 1, nodes: 0 },
            { analyses: 4, nodes: 2 },
            { analyses: 0, nodes: 2 },
        ])).toEqual({
            active: 2, 
            idle: 1, 
            nodeless: 0, 
        });
    });
});

describe('resolveNodeHealth', () => {
    it('should count the errors', () => {
        expect(resolveNodeHealth({ online: true }, [
            { status: 'ok' },
            { status: 'error' },
            { status: 'error' },
        ])).toEqual({ state: 'error', errors: 2 });
    });

    it('should be healthy with working and disabled components', () => {
        expect(resolveNodeHealth({ online: true }, [
            { status: 'ok' },
            { status: 'disabled' },
        ])).toEqual({ state: 'healthy', errors: 0 });
    });

    it('should not call a node healthy that reported nothing', () => {
        expect(resolveNodeHealth({ online: true }, [])).toEqual({ state: 'none', errors: 0 });
    });

    it.each([
        ['working', [{ status: 'ok' }]],
        ['faulty', [{ status: 'error' }]],
        ['no', []],
    ] as const)('should be offline with %s components', (_label, components) => {
        expect(resolveNodeHealth({ online: false }, components).state).toBe('offline');
    });
});

describe('layoutNetwork', () => {
    it('should place running nodes first, then faulty ones, then by name', () => {
        const { hidden, nodes } = layoutNetwork([
            buildNode('delta'),
            buildNode('charlie', { errors: 1 }),
            buildNode('node10'),
            buildNode('node2'),
            buildNode('zulu', { running: 1 }),
            buildNode('bravo', { errors: 2 }),
            buildNode('alpha', { online: false, errors: 1 }),
            buildNode('yankee', { running: 3, errors: 1 }),
        ]);

        expect(hidden).toBe(0);
        expect(nodes.map((el) => el.node.name)).toEqual([
            'yankee',
            'zulu',
            'bravo',
            'charlie',
            'alpha',
            'delta',
            'node2',
            'node10',
        ]);
    });

    it('should place 20 nodes and count the others', () => {
        const input = Array.from({ length: 26 }, (_el, index) => buildNode(`node${index + 1}`));

        expect(layoutNetwork(input).nodes).toHaveLength(20);
        expect(layoutNetwork(input).hidden).toBe(6);
        // nodes that are not loaded yet
        expect(layoutNetwork(input, 20, 70).hidden).toBe(50);
        expect(layoutNetwork(input, 5).nodes).toHaveLength(5);
    });

    it('should spread the nodes on a circle, labels pointing away from the hub', () => {
        const { nodes } = layoutNetwork(['a', 'b', 'c', 'd'].map((name) => buildNode(name)));

        for (const [index, [x, y]] of [[0, -1], [1, 0], [0, 1], [-1, 0]].entries()) {
            expect(nodes[index]!.x).toBeCloseTo(x!);
            expect(nodes[index]!.y).toBeCloseTo(y!);
        }

        expect(nodes.map((el) => el.anchor)).toEqual(['middle', 'start', 'middle', 'end']);
    });

    it('should place nothing without nodes', () => {
        expect(layoutNetwork([])).toEqual({ nodes: [], hidden: 0 });
    });
});
