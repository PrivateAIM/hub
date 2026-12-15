/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { inspect } from 'node:util';
import { isHttpResponseError } from 'hapic';
import { describe, expect, it } from 'vitest';
import { createFakeClient, fakeResponse } from '../../src/testing';

const ID = '00000000-0000-4000-8000-000000000000';

describe('client errors', () => {
    it('should drop the credential, body and query of a refused request but keep the server message', async () => {
        const client = createFakeClient({
            handlers: {
                'POST /events': () => fakeResponse(403, { message: 'denied' }),
                'GET /logs': () => fakeResponse(500),
            },
        });

        client.setAuthorizationHeader({ type: 'Bearer', token: 'secret-token' });

        const error = await client.event.create({ name: 'secret-body' }).catch((e: unknown) => e);

        expect(isHttpResponseError(error)).toBe(true);
        expect(error).toMatchObject({ message: 'denied', response: { status: 403 } });
        expect(inspect(error, { depth: 6 })).not.toMatch(/secret-token|secret-body/);

        const queryError = await client.log.getMany({ filters: { message: 'secret-query' } }).catch((e: unknown) => e);

        expect(isHttpResponseError(queryError)).toBe(true);
        expect(inspect(queryError, { depth: 6 })).not.toMatch(/secret-token|secret-query/);
    });

    it('should keep an explicit error transform', async () => {
        const client = createFakeClient({
            handlers: { 'GET /events/:id': () => fakeResponse(404) },
            errorTransform: () => new Error('custom'),
        });

        await expect(client.event.getOne(ID)).rejects.toThrow('custom');
    });

    it('should refuse a redirect instead of decoding it as the entity', async () => {
        const client = createFakeClient({ handlers: { 'GET /events/:id': () => fakeResponse(302) } });

        expect(client.defaults.redirect).toEqual('manual');

        await expect(client.event.getOne(ID)).rejects.toMatchObject({
            response: { status: 302 },
            request: { url: `http://fake.test/events/${ID}` },
        });
    });
});
