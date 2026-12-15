/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { FakeHandler, FakeHandlerMap, FakeRequest } from '@privateaim/core-http-kit/testing';

import type { RealmScope } from '@authup/access';
import type { FakePermissionEvaluator } from '@authup/server-test-kit';
import type { ActorContext } from '@privateaim/server-kit';

/**
 * An `ActorContext` whose evaluator is known to be the fake, so a spec reads
 * `actor.permissionEvaluator.preEvaluateCalls` without a cast.
 */
export type FakeActorContext = ActorContext & {
    permissionEvaluator: FakePermissionEvaluator;
};

/** A permission row as Authup's management API lists it. */
export type AuthupPermissionRow = {
    id: string,
    clientId?: string | null,
    realmId?: string | null,
};

export type ScopedActorOptions = {
    /** The actor's realm; random when omitted. */
    realmId?: string;
    /** The `realm_scope` every grant of the actor carries. */
    realmScope: `${RealmScope}`;
    /** Defaults to a user of `realmId`. */
    identity?: ActorContext['identity'];
    /**
     * A grant policy that does not lower onto a column: `compile()` answers
     * `post`, and an evaluation of a record passes only when the realm scope
     * matches and the policy holds for the row (no row denies).
     */
    policy?: (attributes: Record<string, any>) => boolean;
};

export type ColumnNamingViolation = {
    table: string,
    property: string,
    column: string,
    reason: string,
};

/** The event reference and realm maps of `@privateaim/server-telemetry-kit`. */
export type EventReferenceMaps = {
    referenceKeys: Record<string, Record<string, string>>,
    excludedTypeKeys: Record<string, string[]>,
    realmKeys: Record<string, string>,
};

export type FakeAuthupRequest = FakeRequest;

export type FakeAuthupHandler = FakeHandler;

export type FakeAuthupHandlerMap = FakeHandlerMap;

export type FakeAuthupClientOptions = {
    baseURL?: string,
    handlers?: FakeAuthupHandlerMap,
    fallback?: FakeAuthupHandler
};

export type CapabilityTokenInput = {
    subjectToken: string,
    cap: string[],
    expiresIn?: number,
    /**
     * Defaults to `storage`.
     */
    audience?: string,
};

export type QueryIndexInvariantDescription = {
    indexes?: string[][] | null,
    filters?: { allowed?: readonly string[] | null },
    sorts?: { allowed?: readonly string[] | null },
};

export type RestrictedPermissionGrant = {
    name: string,
    realmScope?: 'none' | 'own' | 'ownOrNull' | 'any',
};
