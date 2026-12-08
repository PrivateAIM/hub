/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { randomUUID } from 'node:crypto';
import { App, defineCoreHandler } from 'routup';
import { describe, expect, it } from 'vitest';
import { BucketEntity } from '../../../src/adapters/database/index.ts';
import { uploadRequestFilesToBucket } from '../../../src/adapters/http/controllers/bucket/upload.ts';
import { BucketFileComponent } from '../../../src/app/components/bucket-file/index.ts';
import { FakeStorageAdapter } from '../core/entities/bucket/fake-storage.ts';

const BOUNDARY = 'hub-boundary';

/**
 * A multipart body whose connection drops in the middle of a file, as a
 * client aborting its upload looks to the server.
 */
function createAbortedBody(): ReadableStream<Uint8Array> {
    const encoder = new TextEncoder();

    return new ReadableStream({
        start(controller) {
            controller.enqueue(encoder.encode([
                `--${BOUNDARY}`,
                'Content-Disposition: form-data; name="file"; filename="result.json"',
                'Content-Type: application/json',
                '',
                '{"partial":',
            ].join('\r\n')));

            setTimeout(() => controller.error(new Error('aborted')), 20);
        },
    });
}

/**
 * A multipart body whose first part carries a refused path and whose second
 * part keeps streaming after the first one failed.
 */
function createRefusedThenSlowBody(): ReadableStream<Uint8Array> {
    const encoder = new TextEncoder();

    return new ReadableStream({
        start(controller) {
            controller.enqueue(encoder.encode([
                `--${BOUNDARY}`,
                'Content-Disposition: form-data; name="file"; filename="../escape.json"',
                'Content-Type: application/json',
                '',
                '{}',
                `--${BOUNDARY}`,
                'Content-Disposition: form-data; name="file"; filename="result.json"',
                'Content-Type: application/json',
                '',
                '{"partial":',
            ].join('\r\n')));

            setTimeout(() => {
                controller.enqueue(encoder.encode(`true}\r\n--${BOUNDARY}--\r\n`));
                controller.close();
            }, 100);
        },
    });
}

async function upload(body: ReadableStream<Uint8Array>): Promise<Response> {
    const bucket = new BucketEntity();

    bucket.id = randomUUID();
    bucket.name = 'upload-stream';
    bucket.realmId = randomUUID();

    const component = new BucketFileComponent({ storage: new FakeStorageAdapter() });

    await component.start();

    const app = new App();

    app.post('/', defineCoreHandler(async (event) => uploadRequestFilesToBucket(
        event,
        bucket,
        {
            type: 'user',
            id: randomUUID(),
            realmId: bucket.realmId,
        },
        component,
    )));

    // `duplex` is required for a stream body but missing from the DOM lib.
    const init: RequestInit & { duplex: 'half' } = {
        method: 'POST',
        headers: { 'content-type': `multipart/form-data; boundary=${BOUNDARY}` },
        body,
        duplex: 'half',
    };

    return app.fetch(new Request('http://storage.test/', init));
}

describe('uploadRequestFilesToBucket', () => {
    it('fails instead of hanging when the client aborts mid-file', async () => {
        const response = await upload(createAbortedBody());

        expect(response.status).toBeGreaterThanOrEqual(400);
    }, 3000);

    it('refuses a file that fails while the body still streams, without an unhandled rejection', async () => {
        const unhandled: unknown[] = [];
        const listener = (reason: unknown) => {
            unhandled.push(reason);
        };

        process.on('unhandledRejection', listener);

        try {
            const response = await upload(createRefusedThenSlowBody());

            // this app has no error middleware: the status is not mapped here.
            expect(response.status).toBeGreaterThanOrEqual(400);
            expect(await response.text()).toContain('is not allowed');
            expect(unhandled).toEqual([]);
        } finally {
            process.off('unhandledRejection', listener);
        }
    }, 3000);
});
