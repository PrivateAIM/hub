// Upstream: authup/authup#4161 (local copy until @authup/client-web-kit ships a record-realm permission check)
/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { AUTHORIZATION_CHECK_GRANTED, BuiltInPolicyType, PolicyData } from '@authup/access';
import type { IClient } from '@authup/core-http-kit';
import {
    injectHTTPClient,
    injectStore,
    isServerRuntime,
    storeToRefs,
    usePermissionCheck,
} from '@authup/client-web-kit';
import type { Ref } from 'vue';
import {
    computed,
    ref,
    watch,
} from 'vue';
import type { RecordPermissionCheckContext } from './types';

/**
 * The permission names the identity holds in one foreign realm, by
 * `<userId>:<realmId>`. One request answers every name, so the commands of a
 * page share it.
 */
const foreignRealmVerdicts = new Map<string, Promise<Set<string>>>();

function loadForeignRealmVerdicts(client: IClient, userId: string, realmId: string) : Promise<Set<string>> {
    const key = `${userId}:${realmId}`;

    let promise = foreignRealmVerdicts.get(key);

    if (!promise) {
        promise = client.authorization
            .check({
                realms: AUTHORIZATION_CHECK_GRANTED,
                clients: AUTHORIZATION_CHECK_GRANTED,
                targetRealms: [realmId],
            })
            .then((permissions) => new Set(permissions
                .filter((permission) => permission.targetRealms.includes(realmId))
                .map((permission) => permission.name)))
            .catch((e) => {
                // not memoized: the next check asks again
                foreignRealmVerdicts.delete(key);

                throw e;
            });

        foreignRealmVerdicts.set(key, promise);
    }

    return promise;
}

/**
 * Whether one of `name` reaches a record of the given realm: each grant's
 * `realm_scope` is matched against the record's realm, as the server's
 * record checks (`evaluateRecord` of `@authup/access`) do. A bare
 * `usePermissionCheck` asks only whether the permission is held at all, so
 * a grant limited to the actor's own realm also passes for a record of
 * another realm, whose write the server then refuses.
 *
 * The session's verdicts cover the actor's own realm and the global rows
 * only, and deny any other realm whatever the grant. A record of another
 * realm is therefore asked about through its own `POST /authorization/check`
 * naming that realm, so a grant of `realm_scope: any` still reaches it.
 */
export function useRecordPermissionCheck(ctx: () => RecordPermissionCheckContext) : Ref<boolean> {
    const store = injectStore();
    const { realmId: ownRealmId, userId } = storeToRefs(store);
    const client = injectHTTPClient();

    const isForeign = computed(() => {
        const { realmId } = ctx();

        return realmId !== null && realmId !== ownRealmId.value;
    });

    const local = usePermissionCheck(() => {
        const { name, realmId } = ctx();

        return {
            name,
            data: new PolicyData({ [BuiltInPolicyType.REALM_MATCH]: realmId }),
        };
    });

    const foreign = ref(false);

    // Only the newest lookup may store its verdict.
    let sequence = 0;

    watch(
        () => [isForeign.value, ctx().realmId, ctx().name, userId.value] as const,
        async ([foreignRealm, realmId, name, user]) => {
            sequence += 1;

            const current = sequence;

            foreign.value = false;

            // client only: the server render does not await it
            if (!foreignRealm || !realmId || !user || isServerRuntime()) {
                return;
            }

            const names = Array.isArray(name) ? name : [name];

            try {
                const held = await loadForeignRealmVerdicts(client, user, realmId);

                if (current === sequence) {
                    foreign.value = names.some((entry) => held.has(entry));
                }
            } catch {
                // fail closed: no verdict is no permission
            }
        },
        { immediate: true },
    );

    return computed(() => (isForeign.value ? foreign.value : local.value));
}
