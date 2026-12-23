/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { AsyncLocalStorage } from 'node:async_hooks';
import type { EntityEventContext } from './types';

const storage = new AsyncLocalStorage<EntityEventContext | undefined>();

/**
 * Run `fn` with the actor and the request the entity events of its writes are
 * attributed to. The database subscribers have no request at hand, they read
 * it through `useEntityEventContext`. `undefined` runs it unattributed, for
 * work inside of a request that belongs to no single one (a shared queue).
 */
export function runWithEntityEventContext<R>(context: EntityEventContext | undefined, fn: () => R): R {
    return storage.run(context, fn);
}

/** Undefined outside of a request (a queue handler, a job): a write of the system. */
export function useEntityEventContext(): EntityEventContext | undefined {
    return storage.getStore();
}
