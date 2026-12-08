/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { randomUUID } from 'node:crypto';
import { setTimeout as sleep } from 'node:timers/promises';
import type { BucketFileEventDispatcher } from '@privateaim/server-storage-kit';
import { App, defineCoreHandler } from 'routup';
import {
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import { BucketEntity } from '../../../src/adapters/database/index.ts';
import { uploadRequestFilesToBucket } from '../../../src/adapters/http/controllers/bucket/upload.ts';
import { BucketFileComponent } from '../../../src/app/components/bucket-file/index.ts';
import { FakeStorageAdapter } from '../core/entities/bucket/fake-storage.ts';
import { GatedEventDispatcher } from './gated-event-dispatcher.ts';
import { SettleRecordingStorageAdapter } from './settle-recording-storage.ts';

const BOUNDARY = 'hub-boundary';

/**
 * A multipart body whose connection drops in the middle of a file, once
 * `abort` settles, as a client aborting its upload looks to the server.
 */
function createAbortedBody(abort: Promise<unknown> = sleep(20)): ReadableStream<Uint8Array> {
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

            abort.then(() => controller.error(new Error('aborted')));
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

async function upload(
    body: ReadableStream<Uint8Array>,
    options: { storage?: FakeStorageAdapter, dispatcher?: BucketFileEventDispatcher } = {},
): Promise<Response> {
    const { storage = new FakeStorageAdapter(), dispatcher } = options;

    const bucket = new BucketEntity();

    bucket.id = randomUUID();
    bucket.name = 'upload-stream';
    bucket.realmId = randomUUID();

    const component = new BucketFileComponent({ storage });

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
        dispatcher,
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

    // Busboy fails the request on its own, so only the storage write shows
    // whether the abort reached it.
    it('fails the storage write when the client aborts before the file streams into it', async () => {
        const storage = new SettleRecordingStorageAdapter();

        const gate = Promise.withResolvers<void>();

        // the request has failed, so the file stream is destroyed before
        // the held handler copies it.
        const response = await upload(createAbortedBody(sleep(0)), {
            storage,
            dispatcher: new GatedEventDispatcher(gate.promise),
        });

        gate.resolve();

        expect(response.status).toBeGreaterThanOrEqual(400);
        await vi.waitFor(() => expect(storage.settled).toEqual(['rejected']), { timeout: 1000 });
    }, 3000);

    it('fails the storage write when the client aborts while the file streams into it', async () => {
        const storage = new SettleRecordingStorageAdapter();

        const response = await upload(createAbortedBody(storage.started), { storage });

        expect(response.status).toBeGreaterThanOrEqual(400);
        await vi.waitFor(() => expect(storage.settled).toEqual(['rejected']), { timeout: 1000 });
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
