/*
 * Copyright (c) 2024-2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { isAuthorizationCatalogStaleError } from '@authup/access';
import { httpStatusFromCode as authupHttpStatusFromCode, isAuthupError } from '@authup/errors';
import { isObject } from '@authup/kit';
import {
    BadRequestError,
    EntityConflictError,
    EntityNotFoundError,
    EntityRelationInvalidError,
    ErrorCode,
    HubError,
    InternalError,
    StorageInsufficientError,
    codeFromHttpStatus,
    isHubError,
} from '@privateaim/errors';
import { isHTTPError } from '@ebec/http';
import { isClientErrorDueTimeout } from 'hapic';
import {
    AdapterError,
    CodecError,
    ParseError,
    ErrorCode as QueryErrorCode,
    isBaseError,
} from '@rapiq/core';
import {
    isEntityConflictError as isRepositoryConflictError,
    isEntityNotFoundError as isRepositoryNotFoundError,
    isEntityRelationError as isRepositoryRelationError,
    isEntityValidationError as isRepositoryValidationError,
} from 'repoly';
import { EntityRelationLookupError, readDatabaseErrorCode } from 'typeorm-extension';
import { buildErrorMessageForAttributes, isValidupError, stringifyPath } from 'validup';

const ENTITY_CONFLICT_MESSAGE = 'An entry with some unique attributes already exists.';

/**
 * Normalize an unknown error to a HubError. Recognised shapes:
 *
 * 1. HubError instance                 → returned as-is
 * 2. repoly conflict / not found       → EntityConflictError / EntityNotFoundError
 *    repoly relation error (a relation that does not exist, a row still
 *    referred to), or the EntityRelationLookupError behind it → EntityRelationInvalidError
 *    any other repoly validation error (a value the column refuses) → BadRequestError
 * 3. stale authorization catalog       → InternalError
 * 4. any other authup error            → HubError with authup's code and status
 *    (permission_* → 403, *_token → 401, throttled → 429, upstream_error → 502,
 *    upstream_timeout → 504)
 * 4b. outbound hapic request timeout  → HubError `upstream_timeout` (504)
 * 5. rapiq decode error                → BadRequestError carrying its parse trace
 *    (ParseError covers the per-parameter subclasses, CodecError an unresolvable
 *    codec stamp — both are triggered by wire input), and any other rapiq error
 *    with an issue trace (an adapter refusal of a client key); trace-less
 *    Adapter/Build/Merge/Schema errors stay internal
 * 6. validup Issue error               → BadRequestError carrying issues
 * 7. foreign @ebec/http HTTPError      → HubError with the closest semantic code
 * 8. driver error w/ a recognised code → EntityConflictError or StorageInsufficientError
 * 9. anything else                     → InternalError
 *
 * The HTTP status is resolved by the adapter: `error.status` when set,
 * otherwise `httpStatusFromCode(error.code)`.
 */
export function sanitizeError(input: unknown): HubError {
    if (isHubError(input)) {
        return input;
    }

    // A repository's errors, before the shape-based branches below: they are
    // `@ebec/core` errors as well.
    if (isRepositoryConflictError(input)) {
        return new EntityConflictError({
            message: ENTITY_CONFLICT_MESSAGE,
            stack: input.stack,
        });
    }

    // Before the validation branch, whose guard matches a relation error too.
    if (isRepositoryRelationError(input)) {
        // the cause names the relation and the value it was looked up with
        const { message } = input.cause instanceof EntityRelationLookupError ? input.cause : input;

        return new EntityRelationInvalidError({
            message,
            stack: input.stack,
        });
    }

    // The message names the property, never the refused value; that is in the
    // driver error behind `cause`, which is not passed on.
    if (isRepositoryValidationError(input)) {
        return new BadRequestError({
            message: input.message,
            stack: input.stack,
        });
    }

    if (isRepositoryNotFoundError(input)) {
        return new EntityNotFoundError({
            message: input.message,
            stack: input.stack,
        });
    }

    if (input instanceof EntityRelationLookupError) {
        return new EntityRelationInvalidError({
            message: input.message,
            stack: input.stack,
        });
    }

    // The catalog this request fetched predates a grant its token carries — a
    // definition or junction row created between the catalog read and the
    // introspection. Not the caller's fault and not a denial, so neither 4xx
    // fits. Answered 500 so it is logged as a server error rather than hidden
    // behind a client status. Checked BEFORE the generic authup branch: it is a
    // marker-only `AuthupError` with no code of its own, which that branch would
    // resolve to the 400 fallback.
    if (isAuthorizationCatalogStaleError(input)) {
        return new InternalError({
            message: input.message,
            stack: input.stack,
        });
    }

    // Any other authup error — an evaluator denial (`permission_*`), a dead
    // bearer forwarded by the auth middleware (`JWTError`), a throttle (429),
    // an upstream failure (`upstream_error`, 502), a token verification that
    // timed out (`UpstreamTimeoutError`, 504), … — keeps authup's code and
    // answers the status authup itself assigns it. ABOVE the validup branch for the same
    // reason as the rapiq branch below: `evaluationFailed` carries the failed
    // policy's issues, which the validup shape fallback would claim (400).
    if (isAuthupError(input)) {
        return new HubError({
            code: input.code,
            status: authupHttpStatusFromCode(input.code),
            message: input.message,
            stack: input.stack,
            issues: input.issues,
        });
    }

    // An outbound hapic request (core, storage, telemetry, Harbor, …) that ran
    // out of its `timeout`. The client error's message names the upstream URL,
    // so it is not passed on.
    if (isClientErrorDueTimeout(input)) {
        return new HubError({
            code: ErrorCode.UPSTREAM_TIMEOUT,
            message: 'An upstream service did not answer in time.',
        });
    }

    // BEFORE the validup branch, and that order is load-bearing. `isValidupError`
    // falls back to a SHAPE check — any `Error` carrying a non-empty, well-formed
    // `issues` array matches — and since @ebec/core 1.3.2 every `BaseError` has an
    // `issues` array, a rapiq `ParseError` that collected a trace now satisfies it.
    // Classified there, a decode failure would be reported as a validation failure
    // and its message rebuilt from validup's attribute-path helper. Same trap as the
    // one `isHubError` had to be narrowed for; validup's guard is upstream, so the
    // fix here is to claim rapiq's errors first.
    if (input instanceof ParseError || input instanceof CodecError) {
        // The trace is the whole diagnostic. Since @rapiq/core 2.2 a parse records
        // every violation instead of stopping at the first and raises ONE aggregate
        // whose message is only a count — `The input was rejected: 2 violations.` —
        // so without `issues` a 400 no longer tells the client which key was
        // rejected or why. Each issue carries the machine-readable `code`, the
        // canonical `path`, the raw client `key` and the offending value.
        //
        // Passed through unmapped: @ebec/core 1.3.2 vendored blemish's issue model,
        // which is the one rapiq emits, so a rapiq issue IS the `Issue` that
        // `HubError` and the validup branch already carry. Note `meta.parameter` is
        // the CANONICAL parameter name (`filters`, `relations`), not the URL
        // spelling the client sent (`filter`, `include`) — `path` and `key` are
        // what identify the offending input.
        return new BadRequestError({
            message: input.message,
            stack: input.stack,
            issues: input.issues,
        });
    }

    // A rapiq error of any other class that carries an issue trace was caused
    // by the client: rapiq traces exactly the refusals of a request key (an
    // operand the adapter cannot bind, `keyValueInvalid`; a column the
    // database cannot compare, `keyComparisonUnsupported`; a key-resolver key
    // where only a column works). Claimed here, before validup's shape
    // fallback, and with the trace kept as the diagnostic. A server-authored
    // refusal (schema, configuration, an unsupported backend feature) has no
    // trace and stays internal.
    if (isBaseError(input) && input.issues.length > 0) {
        return new BadRequestError({
            message: input.message,
            stack: input.stack,
            issues: input.issues,
        });
    }

    // A trace-less `KEY_VALUE_INVALID` is still the one AdapterError a client causes: an operand
    // the adapter cannot bind to its column — a malformed id on a uuid key
    // (`GET /events/abc`, `filter[id]=abc`), a date that denotes no instant.
    // The other AdapterError codes describe a server-authored condition and
    // stay internal. Port of authup's sanitizeError.
    if (input instanceof AdapterError && input.code === QueryErrorCode.KEY_VALUE_INVALID) {
        return new BadRequestError({
            message: input.message,
            stack: input.stack,
        });
    }

    if (isValidupError(input)) {
        const paths = input.issues.map((issue) => stringifyPath(issue.path));

        return new BadRequestError({
            stack: input.stack,
            message: input.message || buildErrorMessageForAttributes(paths),
            issues: input.issues,
        });
    }

    if (isHTTPError(input)) {
        return new HubError({
            code: codeFromHttpStatus(input.status),
            status: input.status,
            message: input.message,
            stack: input.stack,
        });
    }

    if (isObject(input)) {
        const code = readDatabaseErrorCode(input);

        /**
         * @see https://dev.mysql.com/doc/mysql-errors/8.0/en/server-error-reference.html
         */
        switch (code) {
            case '23505':
            case 'ER_DUP_ENTRY':
            case 'SQLITE_CONSTRAINT_UNIQUE': {
                return new EntityConflictError({
                    message: ENTITY_CONFLICT_MESSAGE,
                    stack: input.stack as string | undefined,
                });
            }
            // postgres `invalid_text_representation`: a bound value the column
            // type cannot parse. Filter operands are refused by the rapiq
            // adapter first; this is the backstop for any other path (a
            // repository `findOneBy`) so a malformed id answers 400, not 500.
            case '22P02':
                return new BadRequestError({
                    message: 'A value could not be parsed for its column type.',
                    stack: input.stack as string | undefined,
                });
            case 'ER_DISK_FULL':
                return new StorageInsufficientError({
                    message: 'No database operation possible, due to the lack of free disk space.',
                    stack: input.stack as string | undefined,
                });
        }

        return new InternalError({
            message: input.message as string | undefined,
            stack: input.stack as string | undefined,
        });
    }

    return new InternalError();
}
