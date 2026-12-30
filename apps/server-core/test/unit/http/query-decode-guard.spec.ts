/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { randomUUID } from 'node:crypto';
import { buildQueryString } from '@privateaim/core-http-kit';
import type { Node } from '@privateaim/core-kit';
import { isClientErrorWithStatusCode } from 'hapic';
import {
    afterAll,
    beforeAll,
    describe,
    expect,
    it,
} from 'vitest';
import { createTestApplication } from '../../app';

// Wire-level half of the key-path guard (the decode seam itself is pinned by
// `test/unit/core/query/decode-key-path-guard.spec.ts`). Since @rapiq/core 2.6
// a `__proto__`/`constructor`/`prototype` path segment is refused like any
// other disallowed key: the legacy bracket dialect prunes it (200, the key
// never reaches the query), the strict v2 dialect answers 400. Never a 500.
describe('src/adapters/http (query decode guard)', () => {
    const suite = createTestApplication();

    beforeAll(async () => {
        await suite.setup();
    });

    afterAll(async () => {
        await suite.teardown();
    });

    const requestStatus = async (path: string): Promise<unknown> => suite.client
        .get(path)
        .then(() => 200, (error) => (isClientErrorWithStatusCode(error, 400) ? 400 : error));

    const requestErrorBody = async (path: string): Promise<Record<string, any>> => suite.client
        .get(path)
        .then(
            () => {
                throw new Error(`Expected ${path} to be rejected.`);
            },
            (error) => error.response.data,
        );

    it.each([
        'sort=__proto__.x',
        'fields=__proto__',
        'filter[__proto__.x]=1',
        'include=__proto__.x',
    ])('prunes a prototype-polluting %s', async (query) => {
        expect(await requestStatus(`nodes?${query}`)).toEqual(200);
        expect(Object.prototype.hasOwnProperty.call(Object.prototype, 'x')).toBe(false);
    });

    // The v2 expression dialect is what the HTTP kits emit (`buildQueryString`),
    // and it is the strict one: the legacy bracket form prunes a disallowed key
    // silently, so only this dialect reaches the trace at all.
    const strictQuery = (input: Parameters<typeof buildQueryString<Node>>[0]) => `nodes${buildQueryString<Node>(input)}`;

    // Since @rapiq/core 2.2 a parse collects every violation and raises ONE
    // aggregate error whose message is just a count, so the response message
    // alone no longer says what was wrong. The trace `sanitizeError` forwards
    // is the only thing that names the rejected key — without it the client
    // gets a 400 it cannot act on.
    it('answers a rejected filter key with a trace naming the key', async () => {
        const body = await requestErrorBody(strictQuery({ filters: { publicKey: 'x' } }));

        expect(body.statusCode).toEqual(400);
        expect(body.message).not.toContain('publicKey');
        expect(body.code).toEqual('bad_request');
        expect(body.issues).toHaveLength(1);
        expect(body.issues[0]).toMatchObject({
            type: 'item',
            code: 'keyNotAllowed',
            path: ['publicKey'],
        });
    });

    // The other half of the payload contract: `issues` is ALWAYS on the wire, as
    // an array, so a client can read it without a presence guard. It is not the
    // same shape `HubError.toJSON()` produces — that one omits the key when the
    // trace is empty — because the error middleware assembles its own payload.
    // Only this path is client-visible, and only this test covers it.
    it('emits an empty issue list on a failure that carries no trace', async () => {
        const body = await requestErrorBody(`nodes/${randomUUID()}`);

        expect(body.statusCode).toEqual(404);
        expect(body.issues).toEqual([]);
    });
});
