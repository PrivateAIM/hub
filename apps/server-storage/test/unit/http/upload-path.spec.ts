/*
 * Copyright (c) 2026.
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
import { createAdminAuthorizationHeader } from '@privateaim/server-test-kit';
import { createTestSuite } from '../../utils/index.ts';
import { createTestBucket } from '../../utils/domains/index.ts';

const BOUNDARY = 'hub-upload-path';

/**
 * A multipart body with one part per filename, written by hand: FormData
 * rewrites some filenames, and a control character only travels in the
 * RFC 5987 `filename*` form.
 */
function createBody(filenames: string[]): string {
    const parts = filenames.map((filename) => [
        `--${BOUNDARY}`,
        `Content-Disposition: form-data; name="file"; filename*=utf-8''${encodeURIComponent(filename)}`,
        'Content-Type: application/octet-stream',
        '',
        'content',
    ].join('\r\n'));

    return `${parts.join('\r\n')}\r\n--${BOUNDARY}--\r\n`;
}

describe('POST /buckets/:id/upload file paths', () => {
    const suite = createTestSuite();
    let authorization: string;
    let bucketId: string;

    beforeAll(async () => {
        await suite.up();
        authorization = await createAdminAuthorizationHeader();

        const { data: bucket } = await suite.client().bucket.create(createTestBucket());

        bucketId = bucket.id;
    });

    afterAll(async () => {
        await suite.down();
    });

    async function upload(filenames: string[]) {
        const baseURL = suite.client().getBaseURL().replace(/\/+$/, '');

        return fetch(`${baseURL}/buckets/${bucketId}/upload`, {
            method: 'POST',
            headers: {
                Authorization: authorization,
                'Content-Type': `multipart/form-data; boundary=${BOUNDARY}`,
            },
            body: createBody(filenames),
        });
    }

    it.each([
        '../../x',
        '/etc/x',
        'src\\main.py',
        'main\r\n.py',
        'main\0.py',
        `${'a'.repeat(300)}/${'b'.repeat(250)}`,
    ])('should refuse %j with 400 naming the file', async (filename) => {
        const response = await upload([filename]);

        expect(response.status).toBe(400);

        const body = await response.json();

        expect(body.message).toContain(JSON.stringify(filename));
    });

    it('should store the normalized path, name and directory', async () => {
        const response = await upload(['./src//nested/main.py/']);

        expect(response.status).toBe(201);

        const body = await response.json();

        expect(body.data).toHaveLength(1);
        expect(body.data[0]).toMatchObject({
            path: 'src/nested/main.py',
            name: 'main.py',
            directory: 'src/nested',
        });
    });

    it.each([
        './src/nested/main.py',
        'src//nested/main.py',
        'src/./nested/main.py',
    ])('should answer 409 when %j spells an existing file', async (filename) => {
        const response = await upload([filename]);

        expect(response.status).toBe(409);
    });

    it('should not store the refused file of a mixed request', async () => {
        const response = await upload(['valid.txt', '../escape.txt']);

        expect(response.status).toBe(400);

        const files = await suite.client().bucketFile.getMany({ filters: { bucketId } });

        expect(files.data.map((file) => file.path)).not.toContain('../escape.txt');
    });
});
