/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { Client } from '@authup/core-http-kit';
import type { ITokenVerifier, TokenVerificationData } from '@authup/server-adapter-kit';
import { UnauthorizedError, isHubError } from '@privateaim/errors';
import { describe, expect, it } from 'vitest';
import { TrustedActorTokenVerifier } from '../../../../src/middlewares/authup/trusted-actor-token-verifier.ts';

const TRUSTED_CLIENT_ID = '00000000-0000-4000-8000-000000000001';
const OTHER_CLIENT_ID = '00000000-0000-4000-8000-000000000002';

class FakeTokenVerifier implements ITokenVerifier {
    constructor(protected data: Partial<TokenVerificationData>) {}

    async verify(): Promise<TokenVerificationData> {
        return { permissions: [], ...this.data } as TokenVerificationData;
    }
}

function createVerifier(data: Partial<TokenVerificationData>, resolve: () => Promise<string> = async () => TRUSTED_CLIENT_ID) {
    return new TrustedActorTokenVerifier(new FakeTokenVerifier(data), resolve);
}

describe('TrustedActorTokenVerifier', () => {
    it('accepts a token exchanged by the trusted client', async () => {
        const verifier = createVerifier({ act: { sub: TRUSTED_CLIENT_ID, sub_kind: 'client' } });

        await expect(verifier.verify('token')).resolves.toMatchObject({ act: { sub: TRUSTED_CLIENT_ID } });
    });

    it('refuses a token exchanged by another client', async () => {
        const verifier = createVerifier({ act: { sub: OTHER_CLIENT_ID, sub_kind: 'client' } });

        await expect(verifier.verify('token')).rejects.toThrow(UnauthorizedError);
    });

    it('refuses a token without an actor', async () => {
        const verifier = createVerifier({});

        await expect(verifier.verify('token')).rejects.toThrow(UnauthorizedError);
    });

    it('answers 502 while the trusted client cannot be resolved and retries later', async () => {
        let calls = 0;
        const verifier = createVerifier(
            { act: { sub: TRUSTED_CLIENT_ID, sub_kind: 'client' } },
            async () => {
                calls++;

                if (calls === 1) {
                    throw new Error('authup down');
                }

                return TRUSTED_CLIENT_ID;
            },
        );

        const error = await verifier.verify('token').then(() => undefined, (e: unknown) => e);

        expect(isHubError(error) && error.status).toBe(502);
        expect(error).toMatchObject({ code: 'upstream_error', message: expect.stringContaining('trusted capability client') });

        await expect(verifier.verify('token')).resolves.toBeDefined();
        await expect(verifier.verify('token')).resolves.toBeDefined();
        expect(calls).toBe(2);
    });

    it('answers 504 when the trusted client lookup ran out of time', async () => {
        // a server that accepts the request and never answers
        const server = createServer(() => {});

        await new Promise<void>((resolve) => {
            server.listen(0, '127.0.0.1', resolve);
        });

        try {
            const { port } = server.address() as AddressInfo;
            const client = new Client({ baseURL: `http://127.0.0.1:${port}/`, timeout: 50 });
            const verifier = createVerifier(
                { act: { sub: TRUSTED_CLIENT_ID, sub_kind: 'client' } },
                async () => (await client.client.getOne('core')).data.id,
            );

            const error = await verifier.verify('token').then(() => undefined, (e: unknown) => e);

            expect(isHubError(error) && error.status).toBe(504);
            expect(error).toMatchObject({ code: 'upstream_timeout' });
        } finally {
            server.closeAllConnections();
            server.close();
        }
    });
});
