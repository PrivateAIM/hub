/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { AuthorizationCatalog, IPermissionEvaluator } from '@authup/access';
import { Client } from '@authup/core-http-kit';
import type { ITokenVerifier, TokenVerificationData } from '@authup/server-adapter-kit';
import { FakePermissionEvaluator } from '@authup/server-test-kit';
import { MemoryTransport } from 'hapic';
import type { IAppEvent } from 'routup';
import { App, defineCoreHandler } from 'routup';
import { describe, expect, it } from 'vitest';
import { mountAuthorizationMiddleware, mountErrorMiddleware } from '../../../../src/middlewares/index.ts';
import type { AuthorizationMiddlewareRegistrationOptions } from '../../../../src/middlewares/index.ts';
import { useRequestEnv, useRequestIdentity, useRequestToken } from '../../../../src/request/index.ts';

// The fake verifier never inspects it.
const TOKEN = 'eyJhbGciOiJub25lIn0.eyJzdWIiOiJ0ZXN0In0.c2lnbmF0dXJl';

const DATA: TokenVerificationData = {
    sub: '00000000-0000-4000-8000-000000000001',
    sub_kind: 'user',
    realm_id: '00000000-0000-4000-8000-000000000002',
    realm_name: 'master',
    scope: 'global',
    permissions: [{ name: 'node_update', realm_scope: 'any' }],
};

const CATALOG: AuthorizationCatalog = {
    permissions: [{
        name: 'node_update',
        realmId: null,
        clientId: null,
        decisionStrategy: null,
        policies: ['binding'],
    }],
    policies: { binding: { type: 'permissionBinding' } },
};

class FakeTokenVerifier implements ITokenVerifier {
    async verify(): Promise<TokenVerificationData> {
        return DATA;
    }
}

/**
 * An Authup client whose catalog reads are counted; any status but 200 fails them.
 */
function createCatalogClient(status: number) {
    const calls: string[] = [];

    const client = new Client({
        baseURL: 'http://authup.test',
        transport: new MemoryTransport({
            fetch: (request) => {
                calls.push(request.url);

                return { status, body: status === 200 ? CATALOG : { message: 'catalog unavailable' } };
            },
        }),
    });

    return { client, calls };
}

type Echo = {
    identity: {
        id: string,
        type: string,
        realmId: string
    } | null,
    token: string | null,
    scopes: string[] | null,
    isFactoryEvaluator: boolean,
};

function createApp(
    options: Omit<AuthorizationMiddlewareRegistrationOptions, 'tokenVerifier'>,
    evaluator?: IPermissionEvaluator,
) {
    const app = new App();

    mountAuthorizationMiddleware(app, { ...options, tokenVerifier: new FakeTokenVerifier() });

    app.get('/', defineCoreHandler((event): Echo => {
        const identity = useRequestIdentity(event);

        return {
            identity: identity ? {
                id: identity.id,
                type: identity.type,
                realmId: identity.realmId,
            } : null,
            token: useRequestToken(event) ?? null,
            scopes: useRequestEnv(event, 'scopes') ?? null,
            isFactoryEvaluator: typeof evaluator !== 'undefined' && useRequestEnv(event, 'permissionEvaluator') === evaluator,
        };
    }));

    mountErrorMiddleware(app);

    return app;
}

async function request(app: App): Promise<{ status: number, body?: Echo }> {
    const response = await app.fetch(new Request('http://hub.test/', { headers: { authorization: `Bearer ${TOKEN}` } }));

    if (response.status !== 200) {
        return { status: response.status };
    }

    return { status: response.status, body: await response.json() };
}

describe('authorization middleware: permission evaluator factory', () => {
    it('attaches the factory evaluator and never reads the catalog', async () => {
        const { client, calls } = createCatalogClient(500);
        const evaluator = new FakePermissionEvaluator();
        const factoryCalls: { data: TokenVerificationData, event: IAppEvent }[] = [];

        const app = createApp({
            authupClient: client,
            permissionEvaluator: (data, event) => {
                factoryCalls.push({ data, event });

                return evaluator;
            },
        }, evaluator);

        const res = await request(app);

        expect(res.status).toBe(200);
        expect(res.body).toEqual({
            identity: {
                id: DATA.sub,
                type: 'user',
                realmId: DATA.realm_id,
            },
            token: TOKEN,
            scopes: ['global'],
            isFactoryEvaluator: true,
        });
        expect(calls).toHaveLength(0);
        expect(factoryCalls).toHaveLength(1);
        expect(factoryCalls[0].data).toEqual(DATA);
    });

    it('awaits an async factory', async () => {
        const evaluator = new FakePermissionEvaluator();

        const app = createApp({ permissionEvaluator: async () => evaluator }, evaluator);

        const res = await request(app);

        expect(res.status).toBe(200);
        expect(res.body?.isFactoryEvaluator).toBe(true);
    });

    it('authenticates without an Authup client', async () => {
        const evaluator = new FakePermissionEvaluator();

        const res = await request(createApp({ permissionEvaluator: () => evaluator }, evaluator));

        expect(res.status).toBe(200);
        expect(res.body?.identity?.id).toBe(DATA.sub);
    });

    it('attaches nothing when the factory throws', async () => {
        const app = createApp({
            permissionEvaluator: () => {
                throw new Error('evaluator unavailable');
            },
        });

        const res = await request(app);

        expect(res.status).toBe(500);
    });
});

describe('authorization middleware: catalog evaluator (no factory)', () => {
    it('reads the catalog and attaches its evaluator', async () => {
        const { client, calls } = createCatalogClient(200);

        const res = await request(createApp({ authupClient: client }));

        expect(res.status).toBe(200);
        expect(res.body?.identity?.id).toBe(DATA.sub);
        expect(res.body?.isFactoryEvaluator).toBe(false);
        expect(calls).toHaveLength(1);
    });

    it('fails the request when the catalog read fails', async () => {
        const { client, calls } = createCatalogClient(500);

        const res = await request(createApp({ authupClient: client }));

        expect(res.status).not.toBe(200);
        expect(calls).toHaveLength(1);
    });

    it('attaches nothing without an Authup client or a factory', async () => {
        const res = await request(createApp({}));

        expect(res.status).toBe(200);
        expect(res.body?.identity).toBeNull();
        expect(res.body?.token).toBeNull();
    });
});
