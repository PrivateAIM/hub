/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { inspect } from 'node:util';
import { MemoryTransport, isHttpResponseError, isNetworkError } from 'hapic';
import { describe, expect, it } from 'vitest';
import { Client } from '../../src';
import { createFakeClient, fakeResponse } from '../../src/testing';

const ID = '00000000-0000-4000-8000-000000000000';

describe('client errors', () => {
    it('should drop the credential and body of a refused request but keep the server message', async () => {
        const client = createFakeClient({ handlers: { 'POST /projects': () => fakeResponse(403, { message: 'denied' }) } });

        client.setAuthorizationHeader({ type: 'Bearer', token: 'secret-token' });

        const error = await client.project.create({ name: 'secret-body' }).catch((e: unknown) => e);

        expect(isHttpResponseError(error)).toBe(true);
        expect(error).toMatchObject({ message: 'denied', response: { status: 403 } });
        expect(inspect(error, { depth: 6 })).not.toMatch(/secret-token|secret-body/);
    });

    it('should drop the query of a failed request', async () => {
        const client = createFakeClient({ handlers: { 'GET /projects': () => fakeResponse(500) } });

        const error = await client.project.getMany({ filters: { name: 'secret-query' } }).catch((e: unknown) => e);

        expect(isHttpResponseError(error)).toBe(true);
        expect(inspect(error, { depth: 6 })).not.toContain('secret-query');
    });

    it('should keep the cause message of a network failure', async () => {
        const client = new Client({
            baseURL: 'http://core.test/',
            transport: new MemoryTransport({
                fetch: () => {
                    throw new Error('connection refused');
                },
            }),
        });

        const error = await client.project.getMany({ filters: { name: 'secret-query' } }).catch((e: unknown) => e);

        expect(isNetworkError(error)).toBe(true);
        expect(error).toHaveProperty('message', expect.stringContaining('connection refused'));
        expect(inspect(error, { depth: 6 })).not.toContain('secret-query');
    });

    it('should keep an explicit error transform', async () => {
        const client = createFakeClient({
            handlers: { 'GET /projects/:id': () => fakeResponse(404) },
            errorTransform: () => new Error('custom'),
        });

        await expect(client.project.getOne(ID)).rejects.toThrow('custom');
    });

    it('should refuse a redirect instead of decoding it as the entity', async () => {
        const client = createFakeClient({ handlers: { 'GET /projects/:id': () => fakeResponse(302) } });

        expect(client.defaults.redirect).toEqual('manual');

        const error = await client.project.getOne(ID).catch((e: unknown) => e);

        expect(isHttpResponseError(error)).toBe(true);
        expect(error).toMatchObject({
            response: { status: 302 },
            request: { url: `http://fake.test/projects/${ID}` },
        });
    });

    it('should refuse a redirect of a stream download', async () => {
        const client = createFakeClient({ handlers: { 'GET /analyses/:id/result/download': () => fakeResponse(307) } });

        const error = await client.analysis.downloadResult(ID).catch((e: unknown) => e);

        expect(isHttpResponseError(error)).toBe(true);
        expect(error).toMatchObject({ response: { status: 307 } });
    });
});
