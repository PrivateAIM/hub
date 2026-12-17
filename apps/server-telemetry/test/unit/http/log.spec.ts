/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import {
    afterAll,
    beforeAll,
    describe,
    expect,
    it,
} from 'vitest';
import { PermissionName, wait } from '@privateaim/kit';
import { createAdminAuthorizationHeader, createRestrictedAccessToken } from '@privateaim/server-test-kit';
import { LogChannel, LogLevel } from '@privateaim/telemetry-kit';
import { createTestSuite } from '../../utils';

describe('log HTTP endpoints', () => {
    const suite = createTestSuite();
    let baseURL: string;
    let authorization: string;

    beforeAll(async () => {
        await suite.setup();
        baseURL = suite.client().getBaseURL().replace(/\/+$/, '');
        authorization = await createAdminAuthorizationHeader();
    });

    afterAll(async () => {
        await suite.teardown();
    });

    const logPayload = {
        message: 'Test log entry',
        level: LogLevel.INFORMATIONAL,
        service: 'test-service',
        channel: LogChannel.HTTP,
        labels: { foo: 'bar', refType: 'analysis' },
    };

    describe('POST /logs', () => {
        it('should create log with 201 status', async () => {
            const response = await fetch(`${baseURL}/logs`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: authorization,
                },
                body: JSON.stringify(logPayload),
            });

            expect(response.status).toBe(201);
        });

        it('should return log entity with time and message', async () => {
            const response = await fetch(`${baseURL}/logs`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: authorization,
                },
                body: JSON.stringify(logPayload),
            });

            const body = await response.json();

            expect(body.meta).toEqual({});
            expect(body.data.time).toBeDefined();
            expect(body.data.message).toBe(logPayload.message);
            expect(body.data.level).toBe(logPayload.level);
            expect(body.data.channel).toBe(logPayload.channel);
            expect(body.data.labels).toBeDefined();
            expect(body.data.labels.foo).toBe('bar');
            expect(body.data.labels.refType).toBe('analysis');
        });
    });

    describe('GET /logs', () => {
        it('should return collection with label filter', async () => {
            // VictoriaLogs buffers before the entry becomes searchable. Poll
            // rather than sleep a fixed second: under full-suite parallelism the
            // flush routinely took longer and this test failed with 0 rows.
            const query = () => fetch(`${baseURL}/logs?filter[foo]=bar`, {
                method: 'GET',
                headers: { Authorization: authorization },
            });

            let response = await query();
            let body = await response.json();

            for (let attempt = 0; attempt < 30 && response.status === 200 && body.data?.length === 0; attempt++) {
                await wait(500);
                response = await query();
                body = await response.json();
            }

            expect(response.status).toBe(200);

            expect(body.data).toBeDefined();
            expect(Array.isArray(body.data)).toBe(true);
            expect(body.data.length).toBeGreaterThanOrEqual(1);
            expect(body.meta).toBeDefined();
            expect(body.meta.total).toBeDefined();
            expect(body.meta.limit).toBeDefined();
            expect(body.meta.offset).toBeDefined();
            // decodeQueryOpen() — deliberately schemaless, no capability discovery
            expect(body.meta.schema).toBeUndefined();
        });

        it('should return 400 when no filter labels provided', async () => {
            const response = await fetch(`${baseURL}/logs`, {
                method: 'GET',
                headers: { Authorization: authorization },
            });

            expect(response.status).toBe(400);
        });

        it('should support pagination params', async () => {
            // VictoriaLogs buffers before writing to disk
            await wait(1_000);

            const response = await fetch(`${baseURL}/logs?filter[foo]=bar&page[limit]=1&page[offset]=0`, {
                method: 'GET',
                headers: { Authorization: authorization },
            });

            expect(response.status).toBe(200);

            const body = await response.json();

            expect(body.data.length).toBeLessThanOrEqual(1);
            expect(body.meta.limit).toBe(1);
            expect(body.meta.offset).toBe(0);
        });
    });

    describe('DELETE /logs', () => {
        it('should delete logs with 202 status', async () => {
            const response = await fetch(`${baseURL}/logs?filter[foo]=bar`, {
                method: 'DELETE',
                headers: { Authorization: authorization },
            });

            expect(response.status).toBe(202);
        });

        it('should return 400 when no filter labels provided', async () => {
            const response = await fetch(`${baseURL}/logs`, {
                method: 'DELETE',
                headers: { Authorization: authorization },
            });

            expect(response.status).toBe(400);
        });

        // Both would otherwise flatten to a bare label equality that deletes
        // logs the filter does not match: `!bar` became `foo=bar`, and
        // `labels.foo` + `x.foo` collapsed to one `foo` label, last-wins.
        it.each([
            ['negated', 'filter[foo]=!bar'],
            ['prefix-colliding', 'filter[labels.foo]=bar&filter[x.foo]=baz'],
        ])('should reject a %s filter with 400', async (_label, qs) => {
            const response = await fetch(`${baseURL}/logs?${qs}`, {
                method: 'DELETE',
                headers: { Authorization: authorization },
            });

            expect(response.status).toBe(400);
        });
    });

    // the restricted user's grants reach its own realm only, a log names none
    it.each([
        ['GET', PermissionName.LOG_READ],
        ['DELETE', PermissionName.LOG_DELETE],
    ])('%s /logs should answer 403 for a realm-limited %s grant', async (method, permission) => {
        const response = await fetch(`${baseURL}/logs?filter[foo]=bar`, {
            method,
            headers: { Authorization: `Bearer ${await createRestrictedAccessToken([permission])}` },
        });

        expect(response.status).toBe(403);
    });
});
