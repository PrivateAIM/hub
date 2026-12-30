/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { HookName, isClientError } from 'hapic';
import { describe, expect, it } from 'vitest';
import { createFakeClient, fakeResponse } from '../../src/testing';

describe('withAuthorization', () => {
    it('should send the resolved bearer token and hand the method to the resolver', async () => {
        const client = createFakeClient({ handlers: { 'GET /buckets/:id': () => ({ data: { id: 'a' }, meta: {} }) } });
        const methods : string[] = [];

        const scoped = client.withAuthorization(async ({ method }) => {
            methods.push(method);

            return 'cap-token';
        });

        await scoped.bucket.getOne('a');

        expect(methods).toEqual(['GET']);
        expect(client.requests).toHaveLength(1);
        expect(client.requests[0].headers.authorization).toBe('Bearer cap-token');
    });

    it('should leave the parent client without the header', async () => {
        const client = createFakeClient();

        client.withAuthorization(async () => 'cap-token');
        await client.bucket.getMany();

        expect(client.requests[0].headers.authorization).toBeUndefined();
    });

    it('should report a 401 or 403 answer to onRefused and rethrow it', async () => {
        const client = createFakeClient({
            handlers: {
                'GET /buckets/:id': () => fakeResponse(401, { message: 'expired' }),
                'DELETE /buckets/:id': () => fakeResponse(403, { message: 'denied' }),
                'GET /buckets': () => fakeResponse(404, { message: 'missing' }),
            },
        });
        const refused : string[] = [];

        const scoped = client.withAuthorization(async () => 'cap-token', {
            onRefused: ({ method }) => {
                refused.push(method);
            },
        });

        await expect(scoped.bucket.getOne('a')).rejects.toSatisfy(isClientError);
        await expect(scoped.bucket.delete('a')).rejects.toSatisfy(isClientError);
        await expect(scoped.bucket.getMany()).rejects.toSatisfy(isClientError);

        expect(refused).toEqual(['GET', 'DELETE']);
    });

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
