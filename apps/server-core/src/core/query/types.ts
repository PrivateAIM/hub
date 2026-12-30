/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { ObjectLiteral, Parameter, Schema } from '@rapiq/core';
import type { ActorContext } from '@privateaim/server-kit';

export type QueryParameter = `${Parameter}`;

export type DecodeQueryOptions<RECORD extends ObjectLiteral = ObjectLiteral> = {
    /**
     * The schema (or name of the registered schema) to validate against.
     */
    schema: Schema<RECORD> | string,
    /**
     * Restrict which parameters are processed (default: all). A parameter
     * that is not listed is neither parsed nor defaulted. E.g. a bulk
     * selection processes `['filters']` only, so a schema
     * `pagination.maxLimit` can never silently truncate the affected row set.
     */
    parameters?: QueryParameter[],
    /**
     * Refuse a key the schema does not allow instead of dropping it, for a
     * read whose answer cannot show that it was dropped (a count).
     */
    throwOnFailure?: boolean,
    /**
     * The acting identity, handed to the schema validate hooks (the
     * relations read gate). Every request decode passes it; a decode
     * without one is a system call and runs ungated.
     */
    actor?: ActorContext,
};

/**
 * Context rapiq hands to every schema validate hook.
 */
export type QueryDecodeContext = {
    actor?: ActorContext,
    /** The name of the schema the query is read from, also at a relation hop. */
    root?: string,
};

export type RelationReadGate = {
    /**
     * The target's read permissions, any of.
     */
    names: string[],
    /**
     * The target is realm-scoped: a joined row is kept only when the actor's
     * grant reaches it, as on the target's own read.
     */
    reach?: boolean,
};

/**
 * How joined rows of a target are treated: all kept, all removed, or checked
 * one by one against the actor's reach.
 */
export type RelationVerdict = 'allow' | 'deny' | 'check';
