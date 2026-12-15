/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { exchangeAuthupToken } from '@privateaim/server-kit';
import { createAdminAccessToken } from '@privateaim/server-test-kit';
import { describe, expect, it } from 'vitest';

function decodePayload(token: string): Record<string, any> {
    return JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf8'));
}

function context() {
    return {
        baseURL: process.env.AUTHUP_URL as string,
        clientId: 'system',
        clientSecret: 'start123',
        realm: 'master',
    };
}

describe('exchangeAuthupToken', () => {
    it('exchanges an access token for a capability token', async () => {
        const subjectToken = await createAdminAccessToken();

        const result = await exchangeAuthupToken(context(), {
            subjectToken,
            audience: 'storage',
            cap: ['bucket:b1:read,write'],
            expiresIn: 60,
        });

        const payload = decodePayload(result.token);

        expect(payload.kind).toEqual('capability_token');
        expect([payload.aud].flat()).toContain('storage');
        expect(payload.cap).toEqual(['bucket:b1:read,write']);
        expect(payload.act.sub).toBeDefined();
        expect(payload.exp - payload.iat).toBeLessThanOrEqual(60);
        expect(result.expiresIn).toBeGreaterThan(0);
        expect(result.expiresIn).toBeLessThanOrEqual(60);
    });

    it('answers 502 for a refused subject token', async () => {
        await expect(exchangeAuthupToken(context(), {
            subjectToken: 'x'.repeat(40),
            audience: 'storage',
            cap: ['bucket:b1:read'],
        })).rejects.toMatchObject({ status: 502, code: 'upstream_error' });
    });

    it('answers 502 for an audience the client may not delegate', async () => {
        const subjectToken = await createAdminAccessToken();

        await expect(exchangeAuthupToken(context(), {
            subjectToken,
            audience: 'telemetry',
            cap: ['bucket:b1:read'],
        })).rejects.toMatchObject({ status: 502 });
    });

    it('answers 502 for a 200 answer whose body is not an object', async () => {
        const server = createServer((_req, res) => {
            res.setHeader('content-type', 'application/json');
            res.end('null');
        });

        await new Promise<void>((resolve) => {
            server.listen(0, '127.0.0.1', resolve); 
        });

        try {
            const { port } = server.address() as AddressInfo;

            await expect(exchangeAuthupToken({
                ...context(),
                baseURL: `http://127.0.0.1:${port}`,
            }, {
                subjectToken: 'x',
                audience: 'storage',
                cap: ['bucket:b1:read'],
            })).rejects.toMatchObject({ status: 502, code: 'upstream_error' });
        } finally {
            await new Promise((resolve) => {
                server.close(resolve); 
            });
        }
    });

    it('reads the lifetime from the token when the answer carries no expires_in', async () => {
        const exp = Math.floor(Date.now() / 1000) + 42;
        const payload = Buffer.from(JSON.stringify({ exp })).toString('base64url');
        const server = createServer((_req, res) => {
            res.setHeader('content-type', 'application/json');
            res.end(JSON.stringify({ access_token: `e30.${payload}.sig`, token_type: 'Bearer' }));
        });

        await new Promise<void>((resolve) => {
            server.listen(0, '127.0.0.1', resolve);
        });

        try {
            const { port } = server.address() as AddressInfo;

            const result = await exchangeAuthupToken({
                ...context(),
                baseURL: `http://127.0.0.1:${port}`,
            }, {
                subjectToken: 'x',
                audience: 'storage',
                cap: ['bucket:b1:read'],
                expiresIn: 300,
            });

            expect(result.expiresIn).toBeGreaterThan(40);
            expect(result.expiresIn).toBeLessThanOrEqual(42);
        } finally {
            await new Promise((resolve) => {
                server.close(resolve);
            });
        }
    });

    it('posts a form to the token endpoint below a base path and answers its refusal 502', async () => {
        const seen: {
            url?: string, 
            contentType?: string, 
            body: string 
        } = { body: '' };
        const server = createServer((req, res) => {
            seen.url = req.url;
            seen.contentType = req.headers['content-type'];
            req.on('data', (chunk) => {
                seen.body += chunk;
            });
            req.on('end', () => {
                res.statusCode = 400;
                res.setHeader('content-type', 'application/json');
                res.end(JSON.stringify({ error: 'invalid_grant', error_description: 'subject token refused' }));
            });
        });

        await new Promise<void>((resolve) => {
            server.listen(0, '127.0.0.1', resolve);
        });

        try {
            const { port } = server.address() as AddressInfo;

            await expect(exchangeAuthupToken({
                ...context(),
                baseURL: `http://127.0.0.1:${port}/auth`,
            }, {
                subjectToken: 'x',
                audience: 'storage',
                cap: ['bucket:b1:read'],
                expiresIn: 30,
            })).rejects.toMatchObject({
                status: 502,
                code: 'upstream_error',
                message: 'invalid_grant: subject token refused',
            });

            expect(seen.url).toEqual('/auth/token');
            expect(seen.contentType).toContain('application/x-www-form-urlencoded');
            expect(new URLSearchParams(seen.body).get('expires_in')).toEqual('30');
        } finally {
            await new Promise((resolve) => {
                server.close(resolve);
            });
        }
    });
});
