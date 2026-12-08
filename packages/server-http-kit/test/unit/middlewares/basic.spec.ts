/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { gzipSync } from 'node:zlib';
import { readRequestBody } from '@routup/basic/body';
import { useRequestCookie } from '@routup/basic/cookie';
import { useRequestQuery } from '@routup/basic/query';
import { App, defineCoreHandler } from 'routup';
import { describe, expect, it } from 'vitest';
import { JSON_BODY_LIMIT, mountBasicMiddleware, mountErrorMiddleware } from '../../../src/middlewares/index.ts';

function toChunkedStream(bytes: Uint8Array, size = 64 * 1024) {
    let offset = 0;

    return new ReadableStream<Uint8Array>({
        pull(controller) {
            if (offset >= bytes.length) {
                controller.close();

                return;
            }

            controller.enqueue(bytes.subarray(offset, offset + size));
            offset += size;
        },
    });
}

function createApp() {
    const app = new App();

    mountBasicMiddleware(app);
    app.post('/', defineCoreHandler(async (event) => ({ body: await readRequestBody(event) ?? null })));
    app.get('/', defineCoreHandler((event) => ({
        cookie: useRequestCookie(event, 'access_token') ?? null,
        query: useRequestQuery(event),
    })));
    mountErrorMiddleware(app);

    return app;
}

describe('mountBasicMiddleware', () => {
    it('parses a json body', async () => {
        const response = await createApp().fetch(new Request('http://hub.test/', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ name: 'node' }),
        }));

        await expect(response.json()).resolves.toEqual({ body: { name: 'node' } });
    });

    it('parses a json body at the limit', async () => {
        const overhead = JSON.stringify({ value: '' }).length;
        const value = 'x'.repeat(JSON_BODY_LIMIT - overhead);
        const response = await createApp().fetch(new Request('http://hub.test/', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ value }),
        }));

        expect(response.status).toEqual(200);

        const payload = await response.json();

        expect(payload.body.value).toHaveLength(value.length);
    });

    it('rejects a json body over the limit with 413', async () => {
        const response = await createApp().fetch(new Request('http://hub.test/', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ value: 'x'.repeat(JSON_BODY_LIMIT) }),
        }));

        expect(response.status).toEqual(413);
    });

    it('rejects a json body over the limit without a content-length', async () => {
        const bytes = new TextEncoder().encode(JSON.stringify({ value: 'x'.repeat(JSON_BODY_LIMIT) }));
        // `duplex` is required for a stream body but missing from the DOM lib.
        const init: RequestInit & { duplex: 'half' } = {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: toChunkedStream(bytes),
            duplex: 'half',
        };
        const response = await createApp().fetch(new Request('http://hub.test/', init));

        expect(response.status).toEqual(413);
    });

    it('parses a gzip json body under the limit', async () => {
        const response = await createApp().fetch(new Request('http://hub.test/', {
            method: 'POST',
            headers: { 'content-type': 'application/json', 'content-encoding': 'gzip' },
            body: gzipSync(JSON.stringify({ name: 'node' })),
        }));

        await expect(response.json()).resolves.toEqual({ body: { name: 'node' } });
    });

    it('rejects a gzip json body that expands past the limit with 413', async () => {
        // ~16 MB of json compressed to a few KB: the limit counts decompressed bytes.
        const compressed = gzipSync(JSON.stringify({ value: 'x'.repeat(16 * JSON_BODY_LIMIT) }));

        expect(compressed.length).toBeLessThan(JSON_BODY_LIMIT);

        const response = await createApp().fetch(new Request('http://hub.test/', {
            method: 'POST',
            headers: { 'content-type': 'application/json', 'content-encoding': 'gzip' },
            body: compressed,
        }));

        expect(response.status).toEqual(413);
    });

    it('does not parse a form body', async () => {
        const response = await createApp().fetch(new Request('http://hub.test/', {
            method: 'POST',
            headers: { 'content-type': 'application/x-www-form-urlencoded' },
            body: 'name=node',
        }));

        const payload = await response.json();

        expect(payload.body?.name).toBeUndefined();
    });

    it('still parses cookies and the query', async () => {
        const response = await createApp().fetch(new Request('http://hub.test/?limit=10', { headers: { cookie: 'access_token=abc' } }));

        await expect(response.json()).resolves.toEqual({ cookie: 'abc', query: { limit: '10' } });
    });
});
