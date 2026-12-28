/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { FakePermissionEvaluator } from '@authup/server-test-kit';
import { OAuth2SubKind } from '@authup/specs';
import { useEntityEventContext } from '@privateaim/server-kit';
import { App, defineCoreHandler } from 'routup';
import { describe, expect, it } from 'vitest';
import { applyTokenVerificationData } from '../../../src/middlewares/authup/utils.ts';
import { mountEntityEventContextMiddleware } from '../../../src/middlewares/index.ts';
import type { RequestEnv } from '../../../src/request/index.ts';
import { buildEntityEventContext, setRequestEnv } from '../../../src/request/index.ts';

async function contextOf(env: Pick<RequestEnv, 'identity' | 'capability'>) {
    const app = new App();

    app.use(defineCoreHandler((event) => {
        setRequestEnv(event, 'identity', env.identity);
        setRequestEnv(event, 'capability', env.capability);

        return event.next();
    }));
    mountEntityEventContextMiddleware(app);
    app.delete('/files/1', defineCoreHandler(async () => {
        // a write happens after other work of the request
        await new Promise((resolve) => {
            setTimeout(resolve, 0);
        });

        return useEntityEventContext();
    }));

    const response = await app.fetch(new Request('http://localhost/files/1', {
        method: 'DELETE',
        headers: { 'user-agent': 'vitest' },
    }));

    return response.json();
}

const request = {
    requestPath: '/files/1',
    requestMethod: 'DELETE',
    requestUserAgent: 'vitest',
};

describe('entity event context middleware', () => {
    it('should name the identity of the request', async () => {
        const context = await contextOf({
            identity: {
                id: 'user-1',
                type: 'user',
                realmId: 'realm-1',
                realmName: 'master',
                attributes: { name: 'admin' },
            },
        });

        expect(context).toEqual({
            ...request,
            actorId: 'user-1',
            actorType: 'user',
            actorName: 'admin',
        });
    });

    it('should name the subject of a capability, which has no identity', async () => {
        const context = await contextOf({
            capability: {
                subject: {
                    id: 'client-1', 
                    type: 'client', 
                    realmId: 'realm-1', 
                },
                entries: [],
                issuedAt: 0,
                expiresAt: 0,
                source: 'header',
            },
        });

        expect(context).toEqual({
            ...request, 
            actorId: 'client-1', 
            actorType: 'client', 
        });
    });

    it.each([
        ['a client by the name its token states', {
            sub_kind: OAuth2SubKind.CLIENT, 
            sub: 'client-1', 
            client_id: 'client-1', 
        }, 'node-1'],
        ['no user by the client it signed in with', {
            sub_kind: OAuth2SubKind.USER, 
            sub: 'user-1', 
            client_id: 'client-1', 
        }, undefined],
        ['no client by the name of another one', {
            sub_kind: OAuth2SubKind.CLIENT, 
            sub: 'client-2', 
            client_id: 'client-1', 
        }, undefined],
    ])('should name %s', async (_label, claims, expected) => {
        const app = new App();

        app.use(defineCoreHandler((event) => {
            applyTokenVerificationData(event, {
                ...claims, 
                client_name: 'node-1', 
                permissions: [], 
            }, new FakePermissionEvaluator());

            return buildEntityEventContext(event);
        }));

        const context = await (await app.fetch(new Request('http://localhost/'))).json();

        expect(context.actorId).toBe(claims.sub);
        expect(context.actorName).toBe(expected);
    });

    it('should name nobody on an anonymous request', async () => {
        expect(await contextOf({})).toEqual(request);
    });

    it('should leave no context behind', () => {
        expect(useEntityEventContext()).toBeUndefined();
    });
});
