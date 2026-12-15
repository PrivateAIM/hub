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

describe('client errors', () => {
    it('should drop the credential and body of a refused request but keep the server message', async () => {
        const client = createFakeClient({ handlers: { 'POST /messages': () => fakeResponse(403, { message: 'denied' }) } });

        client.setAuthorizationHeader({ type: 'Bearer', token: 'secret-token' });

        const error = await client.message.send({ recipients: [{ type: 'client', id: 'n1' }], data: { secret: 'secret-body' } })
            .catch((e: unknown) => e);

        expect(isHttpResponseError(error)).toBe(true);
        expect(error).toMatchObject({ message: 'denied', response: { status: 403 } });
        expect(inspect(error, { depth: 6 })).not.toMatch(/secret-token|secret-body/);
    });

    it('should keep an explicit error transform', async () => {
        const client = createFakeClient({
            handlers: { 'POST /messages/ack': () => fakeResponse(404) },
            errorTransform: () => new Error('custom'),
        });

        await expect(client.message.ack({ ids: ['m1'] })).rejects.toThrow('custom');
    });

    it('should refuse a redirect instead of reading it as a mailbox or a stream', async () => {
        const client = createFakeClient({
            handlers: {
                'GET /messages': () => fakeResponse(302),
                'GET /messages/stream': () => fakeResponse(307),
            },
        });

        expect(client.defaults.redirect).toEqual('manual');

        await expect(client.message.pull({ limit: 1 })).rejects.toMatchObject({ response: { status: 302 } });

        const iterator = client.message.subscribe()[Symbol.asyncIterator]();

        await expect(iterator.next()).rejects.toMatchObject({ response: { status: 307 } });
    });
});
