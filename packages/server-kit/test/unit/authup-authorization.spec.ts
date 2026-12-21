/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { AuthorizationCatalog } from '@authup/access';
import {
    AuthorizationCatalogCache,
    BuiltInPolicyType,
    PolicyData,
    isPermissionError,
} from '@authup/access';
import { Client } from '@authup/core-http-kit';
import { MemoryTransport } from 'hapic';
import { describe, expect, it } from 'vitest';
import {
    createAuthupCatalogCache,
    createAuthupPermissionEvaluator,
    resolveAuthupDecisionPoint,
    resolveAuthupPolicySubject,
} from '../../src/authup/authorization.ts';

const catalog: AuthorizationCatalog = {
    permissions: [{
        name: 'node_update',
        realmId: null,
        clientId: null,
        decisionStrategy: null,
        policies: ['binding'],
    }],
    policies: { binding: { type: 'permissionBinding' }, restricted: { type: 'attributes', query: { name: 'allowed' } } },
};
const cacheOf = (client: Client) => new AuthorizationCatalogCache({ read: () => client.authorization.get() });
const identity = {
    id: '00000000-0000-4000-8000-000000000001',
    type: 'user' as const,
    realmId: '00000000-0000-4000-8000-000000000002',
    realmName: 'tenant',
};

describe('Authup authorization catalog', () => {
    it('loads once for repeated checks and enforces grant realm and policy restrictions', async () => {
        let requests = 0;
        const client = new Client({
            baseURL: 'http://authup.test',
            transport: new MemoryTransport({
                fetch: (request) => {
                    expect(new URL(request.url).pathname).toBe('/authorization');
                    requests += 1;

                    return { status: 200, body: catalog };
                },
            }),
        });
        const evaluator = await createAuthupPermissionEvaluator(cacheOf(client), {
            identity,
            grants: [{
                name: 'node_update',
                realm_scope: 'own',
                policies: ['restricted'],
            }],
        });
        const data = (realm: string, name: string) => new PolicyData({
            [BuiltInPolicyType.REALM_MATCH]: realm,
            [BuiltInPolicyType.ATTRIBUTES]: { name },
        });

        await expect(evaluator.evaluate({ name: 'node_update', data: data('00000000-0000-4000-8000-000000000002', 'allowed') })).resolves.toBeUndefined();

        const denial = (promise: Promise<void>) => promise.then(() => undefined, (e: unknown) => e);

        expect(isPermissionError(await denial(evaluator.evaluate({ name: 'node_update', data: data('00000000-0000-4000-8000-000000000003', 'allowed') })))).toBe(true);
        expect(isPermissionError(await denial(evaluator.evaluate({ name: 'node_update', data: data('00000000-0000-4000-8000-000000000002', 'denied') })))).toBe(true);
        expect(requests).toBe(1);
    });

    it('reads the catalog once for evaluators created from one cache within maxAge', async () => {
        let requests = 0;
        const client = new Client({
            baseURL: 'http://authup.test',
            transport: new MemoryTransport({
                fetch: () => {
                    requests += 1;

                    return { status: 200, body: catalog };
                },
            }),
        });
        const cache = cacheOf(client);
        const grants = [{ name: 'node_update', realm_scope: 'any' as const }];

        const first = await createAuthupPermissionEvaluator(cache, { identity, grants });
        const second = await createAuthupPermissionEvaluator(cache, { identity, grants });

        await expect(first.preEvaluate({ name: 'node_update' })).resolves.toBeUndefined();
        await expect(second.preEvaluate({ name: 'node_update' })).resolves.toBeUndefined();
        expect(requests).toBe(1);

        // Negative control: a separate cache reads again.
        await createAuthupPermissionEvaluator(cacheOf(client), { identity, grants });
        expect(requests).toBe(2);
    });

    it('fails closed when the catalog cannot be loaded', async () => {
        const client = new Client({ baseURL: 'http://authup.test', transport: new MemoryTransport({ fetch: () => ({ status: 403 }) }) });

        await expect(createAuthupPermissionEvaluator(cacheOf(client), { identity, grants: [] })).rejects.toThrow();
    });

    describe('policy subject', () => {
        const client = () => new Client({
            baseURL: 'http://authup.test',
            transport: new MemoryTransport({ fetch: () => ({ status: 200, body: catalog }) }),
        });
        const token = (scope: string, subKind: 'user' | 'client' = 'user') => ({
            sub: identity.id,
            sub_kind: subKind,
            realm_id: identity.realmId,
            realm_name: identity.realmName,
            scope,
            permissions: [{ name: 'node_update', realm_scope: 'any' as const }],
        });

        it('places the identity and its grants for a global-scoped token', async () => {
            const subject = resolveAuthupPolicySubject(token('global openid'));

            expect(subject.identity).toEqual({ ...identity, clientId: null });

            const evaluator = await createAuthupPermissionEvaluator(cacheOf(client()), subject);

            await expect(evaluator.preEvaluate({ name: 'node_update' })).resolves.toBeUndefined();
        });

        // Scope restricts what the caller can do, never who it is: a token
        // without `global` keeps its identity but gets NO grants. Hub used to
        // pass the grants unconditionally, so a narrowly-scoped token was
        // evaluated with its full grants.
        it('keeps the identity but withholds the grants for a token without global scope', async () => {
            const subject = resolveAuthupPolicySubject(token('openid'));

            expect(subject).toEqual({ identity: { ...identity, clientId: null }, grants: [] });

            const evaluator = await createAuthupPermissionEvaluator(cacheOf(client()), subject);
            // A permission DENIAL specifically (answered 403), not just any
            // throw: a TypeError or validation error here would answer 500.
            const error = await evaluator.preEvaluate({ name: 'node_update' }).then(() => undefined, (e: unknown) => e);

            expect(isPermissionError(error)).toBe(true);
        });

        // A definition whose only policy READS the identity (no binding
        // policy) must evaluate against the real caller. Had the identity been
        // removed along with the grants, the identity policy would see nobody
        // and deny a user the definition explicitly admits.
        it('evaluates an identity-only policy against the real identity of a non-global token', async () => {
            const identityCatalog: AuthorizationCatalog = {
                permissions: [{
                    name: 'user_only',
                    realmId: null,
                    clientId: null,
                    decisionStrategy: null,
                    policies: ['users'],
                }],
                policies: { users: { type: 'identity', types: ['user'] } },
            };
            const identityClient = new Client({
                baseURL: 'http://authup.test',
                transport: new MemoryTransport({ fetch: () => ({ status: 200, body: identityCatalog }) }),
            });

            const evaluator = await createAuthupPermissionEvaluator(cacheOf(identityClient), resolveAuthupPolicySubject(token('openid')));

            await expect(evaluator.evaluate({ name: 'user_only' })).resolves.toBeUndefined();

            // Negative control: the same definition denies a client identity,
            // so the pass above is the identity being read, not a vacuous allow.
            const clientEvaluator = await createAuthupPermissionEvaluator(
                cacheOf(identityClient),
                resolveAuthupPolicySubject(token('openid', 'client')),
            );
            const error = await clientEvaluator.evaluate({ name: 'user_only' }).then(() => undefined, (e: unknown) => e);

            expect(isPermissionError(error)).toBe(true);
        });
    });
});

describe('Authup decision point (AUTHUP_DECISION_POINT)', () => {
    // `custom` is a policy type no evaluator here is registered for: the
    // local evaluator cannot decide `custom_read`, only Authup can.
    const decisionCatalog: AuthorizationCatalog = {
        permissions: [
            {
                name: 'custom_read',
                realmId: null,
                clientId: null,
                decisionStrategy: null,
                policies: ['custom'],
            },
            {
                name: 'node_update',
                realmId: null,
                clientId: null,
                decisionStrategy: null,
                policies: ['binding'],
            },
        ],
        policies: { binding: { type: 'permissionBinding' }, custom: { type: 'custom' } },
    };

    // One evaluation at a time travels on the single endpoint.
    type Endpoint = () => Promise<{ status: number, body?: unknown }> | { status: number, body?: unknown };

    const setup = (endpoint: Endpoint) => {
        const calls: string[] = [];
        const client = new Client({
            baseURL: 'http://authup.test',
            transport: new MemoryTransport({
                fetch: (request) => {
                    const { pathname } = new URL(request.url);

                    if (pathname === '/authorization') {
                        return { status: 200, body: decisionCatalog };
                    }

                    calls.push(pathname);

                    return endpoint();
                },
            }),
        });

        return { client, calls };
    };

    const allow: Endpoint = () => ({ status: 200, body: { decision: true } });

    const grants = [
        { name: 'custom_read', realm_scope: 'any' as const },
        {
            name: 'node_update', 
            realm_scope: 'any' as const, 
            policies: ['restricted'], 
        },
    ];
    const denial = (promise: Promise<void>) => promise.then(() => undefined, (e: unknown) => e);
    // A full evaluation is asked only with the record (without one Authup
    // would answer its pre-gate).
    const record = () => new PolicyData({ [BuiltInPolicyType.ATTRIBUTES]: { name: 'record' } });

    it('denies a permission it cannot evaluate and asks nobody when off', async () => {
        const { client, calls } = setup(allow);
        const evaluator = await createAuthupPermissionEvaluator(createAuthupCatalogCache({ client }), { identity, grants });

        expect(isPermissionError(await denial(evaluator.evaluate({ name: 'custom_read', data: record() })))).toBe(true);
        expect(calls).toEqual([]);
        expect(resolveAuthupDecisionPoint(false)).toBeUndefined();
    });

    it('asks Authup about a permission it cannot evaluate when on', async () => {
        const { client, calls } = setup(allow);
        const cache = createAuthupCatalogCache({ client, decisionPoint: resolveAuthupDecisionPoint(true) });
        const evaluator = await createAuthupPermissionEvaluator(cache, { identity, grants });

        await expect(evaluator.evaluate({ name: 'custom_read', data: record() })).resolves.toBeUndefined();
        expect(calls).toEqual(['/access/v1/evaluation']);
    });

    it('never asks Authup about a locally settled denial', async () => {
        const { client, calls } = setup(allow);
        const cache = createAuthupCatalogCache({ client, decisionPoint: resolveAuthupDecisionPoint(true) });
        // no grant of node_update: the binding policy denies locally
        const evaluator = await createAuthupPermissionEvaluator(cache, { identity, grants: [grants[0]] });

        expect(isPermissionError(await denial(evaluator.evaluate({ name: 'node_update' })))).toBe(true);
        expect(calls).toEqual([]);
    });

    it('stays denied when Authup answers without a decision', async () => {
        const errors: unknown[] = [];
        const { client, calls } = setup(() => ({ status: 200, body: {} }));
        const cache = createAuthupCatalogCache({
            client,
            decisionPoint: {
                onError: (e) => {
                    errors.push(e);
                }, 
            }, 
        });
        const evaluator = await createAuthupPermissionEvaluator(cache, { identity, grants });

        expect(isPermissionError(await denial(evaluator.evaluate({ name: 'custom_read', data: record() })))).toBe(true);
        expect(calls).toEqual(['/access/v1/evaluation']);
        expect(errors.length).toBeGreaterThan(0);
    });

    it('stays denied when Authup does not answer in time', async () => {
        const errors: unknown[] = [];
        const { client, calls } = setup(() => new Promise(() => {}));
        const cache = createAuthupCatalogCache({
            client,
            decisionPoint: {
                timeout: 20,
                onError: (e) => {
                    errors.push(e);
                }, 
            }, 
        });
        const evaluator = await createAuthupPermissionEvaluator(cache, { identity, grants });

        expect(isPermissionError(await denial(evaluator.evaluate({ name: 'custom_read', data: record() })))).toBe(true);
        expect(calls).toEqual(['/access/v1/evaluation']);
        expect(errors.length).toBeGreaterThan(0);
    });

    it('stays denied in time when the service token renewal stalls', async () => {
        const errors: unknown[] = [];
        const { client, calls } = setup(allow);
        const cache = createAuthupCatalogCache({
            client,
            decisionPoint: {
                timeout: 20,
                onError: (e) => {
                    errors.push(e);
                },
            },
        });
        const evaluator = await createAuthupPermissionEvaluator(cache, { identity, grants });

        // the catalog is read; from now on every request waits on a token
        // renewal that never ends and does not observe the decision signal
        client.on('request', () => new Promise(() => {}));

        const started = Date.now();

        expect(isPermissionError(await denial(evaluator.evaluate({ name: 'custom_read', data: record() })))).toBe(true);
        expect(Date.now() - started).toBeLessThan(1000);
        expect(calls).toEqual([]);
        expect(errors.length).toBeGreaterThan(0);
    });
});
