/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { randomUUID } from 'node:crypto';
import type { Node } from '@privateaim/core-kit';
import { BadRequestError, EntityNotFoundError, PermissionDeniedError } from '@privateaim/errors';
import type { ActorContext } from '@privateaim/server-kit';
import { createAllowAllActor, createDenyAllActor, createScopedActor  } from '@privateaim/server-test-kit';
import { describe, expect, it } from 'vitest';
import { NodeClientCredentialService } from '../../../../../src/core/services/client-credential/index.ts';
import { FakeNodeRepository } from '../../entities/node/fake-repository.ts';
import { createPermissionActor } from '../../helpers/index.ts';
import { FakeClientCredentialStore } from './fake-credential-store.ts';

/**
 * A manager whose grants reach only its own realm — used to exercise the
 * realm reach of NODE_UPDATE.
 */
function realmManagerActor(realmId: string): ActorContext {
    return createScopedActor({ realmId, realmScope: 'own' });
}

/**
 * The node's own OAuth2 client — a client-type identity of `realmId` that
 * holds no management permission.
 */
function nodeClientActor(clientId: string, realmId = 'realm-b'): ActorContext {
    return createPermissionActor({
        realm: { id: realmId, name: 'node-realm' },
        identity: {
            type: 'client',
            id: clientId,
            realmId,
        },
    });
}

const NODE_ID = randomUUID();

function buildService(opts: { node?: Partial<Node>; secret?: string | null }) {
    const repository = new FakeNodeRepository();

    if (opts.node) {
        repository.seed(repository.create(opts.node));
    }

    const reader = new FakeClientCredentialStore(opts.secret);
    const service = new NodeClientCredentialService({
        repository,
        credentialStore: reader,
    });

    return { service, reader };
}

function baseNode(overrides: Partial<Node> = {}): Partial<Node> {
    return {
        id: NODE_ID,
        realmId: 'realm-b',
        clientId: 'node-client-1',
        ...overrides,
    };
}

describe('NodeClientCredentialService', () => {
    it('should return the credentials of the node client for an any-scoped manager', async () => {
        const { service, reader } = buildService({ node: baseNode() });

        const credentials = await service.getCredentials(NODE_ID, createScopedActor({ realmScope: 'any' }));

        expect(credentials).toEqual({
            id: 'node-client-1',
            name: 'the-name',
            displayName: null,
            secret: 'the-secret',
        });
        expect(reader.calls).toEqual(['node-client-1']);
    });

    it('should return credentials for a same-realm manager', async () => {
        const { service } = buildService({ node: baseNode({ realmId: 'realm-b' }) });

        const credentials = await service.getCredentials(NODE_ID, realmManagerActor('realm-b'));

        expect(credentials.secret).toBe('the-secret');
    });

    it('should return credentials for the node\'s own client without any permission', async () => {
        const { service, reader } = buildService({ node: baseNode() });

        const credentials = await service.getCredentials(NODE_ID, nodeClientActor('node-client-1'));

        expect(credentials.secret).toBe('the-secret');
        expect(reader.calls).toEqual(['node-client-1']);
    });

    it('should deny a foreign client', async () => {
        const { service, reader } = buildService({ node: baseNode() });

        await expect(
            service.getCredentials(NODE_ID, nodeClientActor('some-other-client')),
        ).rejects.toThrow(PermissionDeniedError);
        expect(reader.calls).toHaveLength(0);
    });

    // `node.clientId` is writable by node managers: pointing a node at a
    // client of another realm must not hand that client the node.
    it('should not bind a client of another realm', async () => {
        const { service, reader } = buildService({ node: baseNode() });

        await expect(
            service.getCredentials(NODE_ID, nodeClientActor('node-client-1', 'realm-a')),
        ).rejects.toThrow(PermissionDeniedError);
        expect(reader.calls).toHaveLength(0);
    });

    it('should deny a manager holding NODE_UPDATE only as a capability', async () => {
        const { service, reader } = buildService({ node: baseNode() });

        await expect(
            service.getCredentials(NODE_ID, createScopedActor({ realmId: 'realm-b', realmScope: 'none' })),
        ).rejects.toThrow(PermissionDeniedError);
        expect(reader.calls).toHaveLength(0);
    });

    it('should deny a manager from a different realm', async () => {
        const { service, reader } = buildService({ node: baseNode({ realmId: 'realm-b' }) });

        await expect(
            service.getCredentials(NODE_ID, realmManagerActor('realm-a')),
        ).rejects.toThrow(PermissionDeniedError);
        expect(reader.calls).toHaveLength(0);
    });

    it('should deny an actor without permission', async () => {
        const { service } = buildService({ node: baseNode() });

        await expect(
            service.getCredentials(NODE_ID, createDenyAllActor()),
        ).rejects.toThrow(PermissionDeniedError);
    });

    it('should surface a failing permission check instead of denying', async () => {
        const { service, reader } = buildService({ node: baseNode() });
        const failure = new Error('catalog unreachable');
        const actor = createDenyAllActor();

        actor.permissionEvaluator.denyAll(failure);

        await expect(service.getCredentials(NODE_ID, actor)).rejects.toBe(failure);
        expect(reader.calls).toHaveLength(0);
    });

    it('should reject when the node has no client provisioned', async () => {
        const { service } = buildService({ node: baseNode({ clientId: null }) });

        await expect(
            service.getCredentials(NODE_ID, createAllowAllActor()),
        ).rejects.toThrow(BadRequestError);
    });

    it('should 404 for an unknown node', async () => {
        const { service } = buildService({});

        await expect(
            service.getCredentials(randomUUID(), createAllowAllActor()),
        ).rejects.toThrow(EntityNotFoundError);
    });

    it('should authorize before exposing provisioning state', async () => {
        // A denied actor on an unprovisioned node must be rejected by the auth
        // gate, never leak provisioning state via BadRequestError.
        const { service, reader } = buildService({ node: baseNode({ clientId: null }) });

        await expect(
            service.getCredentials(NODE_ID, createDenyAllActor()),
        ).rejects.not.toBeInstanceOf(BadRequestError);
        expect(reader.calls).toHaveLength(0);
    });

    describe('setCredentials', () => {
        it('should rotate (no secret) for a manager', async () => {
            const { service, reader } = buildService({ node: baseNode() });

            const credentials = await service.setCredentials(NODE_ID, {}, createAllowAllActor());

            expect(reader.writes).toEqual([{ clientId: 'node-client-1', data: {} }]);
            expect(credentials.secret).toBe('generated-secret');
        });

        it('should set a provided secret for a manager', async () => {
            const { service, reader } = buildService({ node: baseNode() });

            await service.setCredentials(NODE_ID, { secret: 'my-secret' }, createAllowAllActor());

            expect(reader.writes).toEqual([{ clientId: 'node-client-1', data: { secret: 'my-secret' } }]);
        });

        it('should update the client name and display name', async () => {
            const { service, reader } = buildService({ node: baseNode() });

            await service.setCredentials(
                NODE_ID,
                { name: 'new-name', displayName: 'New Name' },
                createAllowAllActor(),
            );

            expect(reader.writes).toEqual([{
                clientId: 'node-client-1',
                data: { name: 'new-name', displayName: 'New Name' },
            }]);
        });

        it('should let the node\'s own client rotate its credentials without any permission', async () => {
            const { service, reader } = buildService({ node: baseNode() });

            const credentials = await service.setCredentials(NODE_ID, {}, nodeClientActor('node-client-1'));

            expect(reader.writes).toEqual([{ clientId: 'node-client-1', data: {} }]);
            expect(credentials.secret).toBe('generated-secret');
        });

        it('should deny a foreign client', async () => {
            const { service, reader } = buildService({ node: baseNode() });

            await expect(
                service.setCredentials(NODE_ID, {}, nodeClientActor('some-other-client')),
            ).rejects.toThrow(PermissionDeniedError);
            expect(reader.writes).toHaveLength(0);
        });

        it('should deny without permission', async () => {
            const { service, reader } = buildService({ node: baseNode() });

            await expect(
                service.setCredentials(NODE_ID, {}, createDenyAllActor()),
            ).rejects.toThrow(PermissionDeniedError);
            expect(reader.writes).toHaveLength(0);
        });

        it('should deny a manager from a different realm', async () => {
            const { service, reader } = buildService({ node: baseNode({ realmId: 'realm-b' }) });

            await expect(
                service.setCredentials(NODE_ID, {}, realmManagerActor('realm-a')),
            ).rejects.toThrow(PermissionDeniedError);
            expect(reader.writes).toHaveLength(0);
        });

        it('should reject when the node has no client provisioned', async () => {
            const { service } = buildService({ node: baseNode({ clientId: null }) });

            await expect(
                service.setCredentials(NODE_ID, {}, createAllowAllActor()),
            ).rejects.toThrow(BadRequestError);
        });
    });
});
