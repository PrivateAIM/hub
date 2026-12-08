/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { randomUUID } from 'node:crypto';
import type { Readable } from 'node:stream';
import { App, defineCoreHandler } from 'routup';
import { describe, expect, it } from 'vitest';
import { BucketEntity } from '../../../src/adapters/database/index.ts';
import { uploadRequestFilesToBucket } from '../../../src/adapters/http/controllers/bucket/upload.ts';
import { BucketFileComponent } from '../../../src/app/components/bucket-file/index.ts';
import { FakeStorageAdapter } from '../core/entities/bucket/fake-storage.ts';

const BOUNDARY = 'hub-boundary';

/**
 * A storage whose write fails after the first chunk arrived, as a storage
 * backend going away in the middle of an upload.
 */
class FailingMidStreamStorageAdapter extends FakeStorageAdapter {
    override async putObject(_bucket: string, _key: string, data: Buffer | Readable): Promise<void> {
        if (Buffer.isBuffer(data)) {
            throw new Error('storage unavailable');
        }

        // fail once the first chunk arrived
        await data[Symbol.asyncIterator]().next();

        throw new Error('storage unavailable');
    }
}

/**
 * A multipart body whose file keeps streaming after its first chunk, so the
 * storage fails while the parser still has bytes of the file to deliver.
 */
function createSlowBody(): ReadableStream<Uint8Array> {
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

            setTimeout(() => {
                controller.enqueue(encoder.encode(`${'1'.repeat(256 * 1024)}}\r\n--${BOUNDARY}--\r\n`));
                controller.close();
            }, 100);
        },
    });
}

describe('uploadRequestFilesToBucket', () => {
    it('fails instead of hanging when the storage fails mid-file', async () => {
        const bucket = new BucketEntity();

        bucket.id = randomUUID();
        bucket.name = 'upload-storage-failure';
        bucket.realmId = randomUUID();

        const component = new BucketFileComponent({ storage: new FailingMidStreamStorageAdapter() });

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
            body: createSlowBody(),
            duplex: 'half',
        };

        const response = await app.fetch(new Request('http://storage.test/', init));

        expect(response.status).toBeGreaterThanOrEqual(400);
        expect(await response.text()).toContain('storage unavailable');
    }, 3000);
});
