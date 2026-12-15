/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { randomUUID } from 'node:crypto';
import type { PermissionCompileResult } from '@authup/access';
import { BuiltInPolicyType, PermissionError, realmScopeMatches } from '@authup/access';
import { eq, or } from '@rapiq/core';
import { FakePermissionEvaluator, createDenyAllActor as createAuthupDenyAllActor } from '@authup/server-test-kit';
import type { FakeActorContext, ScopedActorOptions } from './types.ts';

export function createAllowAllActor(realmId?: string): FakeActorContext {
    const id = realmId ?? randomUUID();

    return {
        permissionEvaluator: new FakePermissionEvaluator(),
        realm: { id, name: 'test-realm' },
        identity: { id: randomUUID(), type: 'user' },
        metadata: {},
    };
}

/**
 * Denies with authup's `PermissionError`, the error the production evaluator
 * throws, so code that tells a denial apart from other failures (authup's
 * `reachesRecord`, which reads only `isPermissionError`) sees the real thing.
 */
export function createDenyAllActor(realmId?: string): FakeActorContext {
    const id = realmId ?? randomUUID();

    return {
        ...createAuthupDenyAllActor<FakeActorContext['identity']>({ id: randomUUID(), type: 'user' }),
        realm: { id, name: 'test-realm' },
        metadata: {},
    };
}

/**
 * An actor whose every grant carries `realmScope`, enforced the way authup
 * enforces it: an evaluation whose data names a `realmMatch` passes only when
 * `realmScopeMatches` does, and `compile()` returns the verdict authup lowers
 * the scope to. Evaluations without `realmMatch` and a row (capability
 * pre-gates) pass. With a `policy` the grant does not lower: `compile()`
 * answers `post` and a record additionally has to satisfy the policy, also
 * one of no realm (`realm: false`), which is evaluated on its row alone.
 */
export function createScopedActor(options: ScopedActorOptions): FakeActorContext {
    const id = options.realmId ?? randomUUID();

    const permissionEvaluator = new FakePermissionEvaluator(({ ctx }) => {
        if (!ctx.data) {
            return;
        }

        if (ctx.data.has(BuiltInPolicyType.REALM_MATCH)) {
            const resourceRealmId = ctx.data.get<string | null>(BuiltInPolicyType.REALM_MATCH);

            if (!realmScopeMatches(options.realmScope, resourceRealmId, id)) {
                throw PermissionError.evaluationFailed(ctx.name);
            }
        } else if (!ctx.data.has(BuiltInPolicyType.ATTRIBUTES)) {
            // a capability pre-gate
            return;
        }

        // a record of no realm (`realm: false`) carries its attributes alone
        if (!options.policy) {
            return;
        }

        const attributes = ctx.data.has(BuiltInPolicyType.ATTRIBUTES) ?
            ctx.data.get<Record<string, any> | undefined>(BuiltInPolicyType.ATTRIBUTES) :
            undefined;

        if (!attributes || !options.policy(attributes)) {
            throw PermissionError.evaluationFailed(ctx.name);
        }
    });

    permissionEvaluator.setCompileResult(
        options.policy && options.realmScope !== 'none' ?
            { verdict: 'post' } :
            compileRealmScope(options.realmScope, id),
    );

    return {
        permissionEvaluator,
        realm: { id, name: 'test-realm' },
        identity: options.identity ?? {
            id: randomUUID(),
            type: 'user',
            realmId: id,
        },
        metadata: {},
    };
}

function compileRealmScope(realmScope: ScopedActorOptions['realmScope'], realmId: string): PermissionCompileResult {
    switch (realmScope) {
        case 'any':
            return { verdict: 'allow' };
        case 'own':
            return { verdict: 'conditional', condition: eq('realmId', realmId) };
        case 'ownOrNull':
            return { verdict: 'conditional', condition: or(eq('realmId', realmId), eq('realmId', null)) };
        default:
            return { verdict: 'deny' };
    }
}
