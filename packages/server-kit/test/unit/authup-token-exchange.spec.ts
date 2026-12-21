/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { createServer } from 'node:net';
import type { AddressInfo } from 'node:net';
import { inspect } from 'node:util';
import { describe, expect, it } from 'vitest';
import { exchangeAuthupToken } from '../../src/authup/token-exchange.ts';

const CLIENT_SECRET = 'client-secret-7f3a9c';
const SUBJECT_TOKEN = 'subject-token-5b2e1d';

/**
 * A port that accepts and then drops every connection, so the token request
 * fails without an HTTP answer and the client error becomes the `cause`.
 */
async function withDroppingServer(fn: (baseURL: string) => Promise<void>) {
    const server = createServer((socket) => socket.destroy());

    await new Promise<void>((resolve) => {
        server.listen(0, '127.0.0.1', resolve);
    });

    try {
        const { port } = server.address() as AddressInfo;

        await fn(`http://127.0.0.1:${port}`);
    } finally {
        await new Promise((resolve) => {
            server.close(resolve);
        });
    }
}

describe('exchangeAuthupToken failure', () => {
    it('keeps neither the client secret nor the subject token in the error cause', async () => {
        await withDroppingServer(async (baseURL) => {
            const error = await exchangeAuthupToken({
                baseURL,
                clientId: 'system',
                clientSecret: CLIENT_SECRET,
                realm: 'master',
            }, {
                subjectToken: SUBJECT_TOKEN,
                audience: 'storage',
                cap: ['bucket:b1:read'],
            }).then(() => undefined, (e: unknown) => e);

            expect(error).toMatchObject({ status: 502, code: 'upstream_error' });
            expect(error).toHaveProperty('cause');

            // what a logger prints of the error and of its cause chain
            const printed = inspect(error, { depth: Infinity });

            expect(printed).not.toContain(CLIENT_SECRET);
            expect(printed).not.toContain(SUBJECT_TOKEN);
        });
    });
});
