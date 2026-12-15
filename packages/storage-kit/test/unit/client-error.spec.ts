/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { inspect } from 'node:util';
import { HookName, isHttpResponseError } from 'hapic';
import { describe, expect, it } from 'vitest';
import { createFakeClient, fakeResponse } from '../../src/testing';

const ID = '00000000-0000-4000-8000-000000000000';

describe('client errors', () => {
    it('should drop the credential and body of a refused request but keep the server message', async () => {
        const client = createFakeClient({ handlers: { 'POST /buckets': () => fakeResponse(403, { message: 'denied' }) } });

        const scoped = client.withAuthorization(async () => 'secret-token');

        const error = await scoped.bucket.create({ name: 'secret-body' }).catch((e: unknown) => e);

        expect(isHttpResponseError(error)).toBe(true);
        expect(error).toMatchObject({ message: 'denied', response: { status: 403 } });
        expect(inspect(error, { depth: 6 })).not.toMatch(/secret-token|secret-body/);
    });

    it('should keep an explicit error transform', async () => {
        const client = createFakeClient({
            handlers: { 'GET /buckets/:id': () => fakeResponse(404) },
            errorTransform: () => new Error('custom'),
        });

        await expect(client.bucket.getOne(ID)).rejects.toThrow('custom');
        await expect(client.withAuthorization(async () => 'cap-token').bucket.getOne(ID)).rejects.toThrow('custom');
    });

    it('should refuse a redirect instead of decoding it as the entity or stream', async () => {
        const client = createFakeClient({
            handlers: {
                'GET /buckets/:id': () => fakeResponse(302),
                'GET /bucket-files/:id/stream': () => fakeResponse(307),
            },
        });

        expect(client.defaults.redirect).toEqual('manual');

        const scoped = client.withAuthorization(async () => 'cap-token');

        const error = await scoped.bucket.getOne(ID).catch((e: unknown) => e);

        expect(isHttpResponseError(error)).toBe(true);
        expect(error).toMatchObject({
            response: { status: 302 },
            request: { url: `http://fake.test/buckets/${ID}` },
        });

        await expect(scoped.bucketFile.stream(ID)).rejects.toMatchObject({ response: { status: 307 } });
    });
});

describe('withAuthorization scope', () => {
    it('should send the capability, not an authorization header of the parent', async () => {
        const client = createFakeClient();

        client.setAuthorizationHeader({ type: 'Bearer', token: 'parent-token' });

        await client.withAuthorization(async () => 'cap-token').bucket.getMany();

        expect(client.requests[0].headers.authorization).toEqual('Bearer cap-token');
    });

    it('should send no capability to another origin and not resolve one for it', async () => {
        const client = createFakeClient();
        const methods : string[] = [];

        const scoped = client.withAuthorization(async ({ method }) => {
            methods.push(method);

            return 'cap-token';
        });

        await scoped.get('http://other.test/buckets');

        expect(client.requests[0].headers.authorization).toBeUndefined();
        expect(methods).toEqual([]);
    });

    it('should resolve the capability again for a retried request', async () => {
        let attempt = 0;
        const client = createFakeClient({
            handlers: {
                'GET /buckets': () => {
                    attempt++;

                    return attempt === 1 ?
                        fakeResponse(401, { message: 'expired' }) :
                        { data: [], meta: { total: 0 } };
                },
            },
        });

        const tokens = ['first-token', 'second-token'];
        const scoped = client.withAuthorization(async () => tokens.shift() ?? '');

        scoped.on(HookName.RESPONSE_ERROR, (error) => {
            if (attempt === 1 && error.request) {
                return error.request;
            }

            throw error;
        });

        await scoped.bucket.getMany();

        expect(client.requests.map((request) => request.headers.authorization))
            .toEqual(['Bearer first-token', 'Bearer second-token']);
    });
});
