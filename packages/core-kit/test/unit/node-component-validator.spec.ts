/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { describe, expect, it } from 'vitest';
import { isValidupError } from 'validup';
import {
    NodeComponentIssueCode,
    NodeComponentName,
    NodeComponentReportValidator,
    NodeComponentsReportValidator,
} from '../../src';

describe('NodeComponentsReportValidator', () => {
    const validator = new NodeComponentsReportValidator();
    const component = {
        name: 'podOrchestrator' as const,
        status: 'ok' as const,
        version: '0.2.2',
        latency: 12.4,
        uptime: 180000,
        checksTotal: 1310,
        checksSuccessful: 1308,
    };

    it('accepts a full snapshot unchanged', async () => {
        await expect(validator.run({ components: [component] })).resolves.toEqual({ components: [component] });
    });

    it('accepts a node version', async () => {
        const input = { version: '1.0.0', components: [component] };

        await expect(validator.run(input)).resolves.toEqual(input);
    });

    it('accepts integers at the 32-bit maximum', async () => {
        const input = {
            components: [{
                ...component,
                uptime: 2147483647,
                checksTotal: 2147483647,
                checksSuccessful: 2147483647,
            }],
        };

        await expect(validator.run(input)).resolves.toEqual(input);
    });

    it('accepts every known component', async () => {
        const input = { components: Object.values(NodeComponentName).map((name) => ({ name, status: 'ok' as const })) };

        await expect(validator.run(input)).resolves.toEqual(input);
    });

    it('drops unknown keys', async () => {
        const input: Record<string, unknown> = { components: [{ ...component, extra: 1 }] };

        await expect(validator.run(input)).resolves.toEqual({ components: [component] });
    });

    it('preserves null values', async () => {
        const input = {
            components: [{
                name: 'storage' as const, 
                status: 'ok' as const, 
                version: null, 
                message: null, 
                uptime: null, 
                latency: null, 
                checksTotal: null, 
                checksSuccessful: null,
            }],
        };

        await expect(validator.run(input)).resolves.toEqual(input);
    });

    it.each([
        { components: [] },
        { components: [component, component] },
        { components: [{ ...component, name: 'Pod Orch' }] },
        { components: [{ ...component, name: 'pod-orchestrator' }] },
        { components: [{ ...component, name: 'unknown' }] },
        { components: [{ ...component, status: 'down' }] },
        {
            components: [{
                ...component, 
                checksSuccessful: 5, 
                checksTotal: 4, 
            }], 
        },
        { components: [{ ...component, latency: -1 }] },
        { components: [{ ...component, uptime: 1.5 }] },
        { components: [{ ...component, message: 'x'.repeat(1025) }] },
        { version: '', components: [component] },
        { components: [{ ...component, uptime: 2147483648 }] },
        { components: [{ ...component, checksTotal: 2147483648 }] },
        {
            components: [{
                ...component, 
                checksTotal: null, 
                checksSuccessful: 2147483648, 
            }], 
        },
        { components: Array.from({ length: 65 }, (_, i) => ({ name: `c${i}`, status: 'ok' })) },
    ] as Record<string, any>[])('rejects %#', async (input) => {
        await expect(validator.run(input)).rejects.toSatisfy(isValidupError);
    });
});

describe('node component issue codes', () => {
    it('reports duplicate component names with their own code', async () => {
        const component = { name: 'storage' as const, status: 'ok' as const };

        await expect(new NodeComponentsReportValidator().run({ components: [component, { ...component }] })).rejects.toMatchObject({
            issues: [{
                path: ['components'],
                code: NodeComponentIssueCode.NAME_DUPLICATE,
                data: { names: ['storage'] },
            }],
        });
    });

    it('reports more successful checks than checks with their own code', async () => {
        await expect(new NodeComponentReportValidator().run({
            name: 'storage',
            status: 'ok',
            checksTotal: 2,
            checksSuccessful: 3,
        })).rejects.toMatchObject({
            issues: [{
                path: ['checksSuccessful'],
                code: NodeComponentIssueCode.CHECKS_SUCCESSFUL_EXCEEDED,
                data: { checksTotal: 2 },
            }],
        });
    });
});

describe('NodeComponentReportValidator', () => {
    const validator = new NodeComponentReportValidator();

    it('accepts a full report', async () => {
        const input = {
            name: 'storage' as const,
            status: 'ok' as const,
            version: '0.5.1',
            uptime: 4200,
            latency: 3,
            checksTotal: 10,
            checksSuccessful: 9,
        };

        await expect(validator.run(input)).resolves.toEqual(input);
    });

    it('accepts uptime at the 32-bit maximum', async () => {
        const input = {
            name: 'storage' as const, 
            status: 'ok' as const, 
            uptime: 2147483647, 
        };

        await expect(validator.run(input)).resolves.toEqual(input);
    });

    it.each([
        { status: 'ok' },
        { name: 'storage' },
        { name: 'Bad Name', status: 'ok' },
        { name: 'message_broker', status: 'ok' },
        { name: 'hubAdapter', status: 'ok' },
        {
            name: 'storage', 
            status: 'ok', 
            uptime: 2147483648, 
        },
        {
            name: 'storage', 
            status: 'ok', 
            checksTotal: 2, 
            checksSuccessful: 3, 
        },
        {
            name: 'storage', 
            status: 'ok', 
            latency: -1, 
        },
        {},
    ] as Record<string, any>[])('rejects %#', async (input) => {
        await expect(validator.run(input)).rejects.toSatisfy(isValidupError);
    });
});
