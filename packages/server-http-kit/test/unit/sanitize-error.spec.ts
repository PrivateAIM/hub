/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { AuthorizationCatalogStaleError, PermissionError } from '@authup/access';
import { AuthupError } from '@authup/errors';
import { JWTError } from '@authup/specs';
import type { HubError } from '@privateaim/errors';
import {
    BadRequestError,
    ErrorCode as HubErrorCode,
    InternalError,
    ValidationError,
    httpStatusFromCode,
    isBadRequestError,
    isEntityConflictError,
    isEntityNotFoundError,
    isHubError,
    isInternalError,
    isValidationError,
} from '@privateaim/errors';
import { defineIssueItem } from '@ebec/core';
import {
    AdapterError,
    CodecError,
    ErrorCode,
    FiltersParseError,
    ParseError,
    SchemaError,
    buildIssue,
} from '@rapiq/core';
import { ErrorCode as ClientErrorCode, createClientError } from 'hapic';
import {
    EntityConflictError as RepositoryConflictError,
    EntityNotFoundError as RepositoryNotFoundError,
    EntityRelationError as RepositoryRelationError,
    EntityValidationError as RepositoryValidationError,
} from 'repoly';
import { EntityRelationLookupError } from 'typeorm-extension';
import { ValidupError } from 'validup';
import { describe, expect, it } from 'vitest';
import { sanitizeError } from '../../src/core';

/** What the error middleware answers. */
function statusOf(error: HubError): number {
    return error.status ?? httpStatusFromCode(error.code);
}

describe('core/error/sanitize', () => {
    it('should map a rapiq parse error to a bad request error', () => {
        const input = FiltersParseError.keyNotPermitted('approvalStatus');

        const output = sanitizeError(input);

        expect(isBadRequestError(output)).toBeTruthy();
        expect(output.message).toEqual('The key approvalStatus is not permitted.');
    });

    it('should carry the rapiq parse trace onto the bad request error', () => {
        // Since @rapiq/core 2.2 a parse collects every violation and raises one
        // aggregate whose message is only a count, so the trace is the only
        // thing that names the rejected keys. Dropping it would answer a
        // malformed query with `The input was rejected: 2 violations.` and
        // nothing else.
        const input = ParseError.inputRejected([
            buildIssue({
                code: ErrorCode.KEY_NOT_ALLOWED,
                parameter: 'filters',
                key: 'publicKey',
                path: ['publicKey'],
                message: 'The key publicKey is not permitted.',
            }),
            buildIssue({
                code: ErrorCode.KEY_NOT_ALLOWED,
                parameter: 'sorts',
                key: 'secret',
                path: ['secret'],
                message: 'The key secret is not permitted.',
            }),
        ]);

        const output = sanitizeError(input);

        expect(isBadRequestError(output)).toBeTruthy();
        expect(output.issues).toHaveLength(2);
        expect(output.issues.map((issue) => issue.path)).toEqual([['publicKey'], ['secret']]);
    });

    it('should keep the parse trace across a JSON round trip', () => {
        // `toJSON()`, NOT the wire payload: `mountErrorMiddleware` builds its own
        // object and always emits `issues` (empty array included), while
        // `BaseError.toJSON()` omits the key when the trace is empty. What this
        // pins is that the trace survives serialization at all — an issue that
        // did not would be dropped on any hop between services. The
        // client-visible payload is pinned over real HTTP in server-core's
        // `test/unit/http/query-decode-guard.spec.ts`.
        const traced = sanitizeError(ParseError.inputRejected([
            buildIssue({
                code: ErrorCode.KEY_NOT_ALLOWED,
                parameter: 'filters',
                key: 'publicKey',
                path: ['publicKey'],
                message: 'The key publicKey is not permitted.',
            }),
        ]));

        const payload = JSON.parse(JSON.stringify(traced));

        expect(payload.issues).toHaveLength(1);
        expect(payload.issues[0]).toMatchObject({
            code: ErrorCode.KEY_NOT_ALLOWED,
            path: ['publicKey'],
        });

        // The empty-trace half of the same asymmetry: omitted by `toJSON()`,
        // present as `[]` on the wire.
        expect(JSON.parse(JSON.stringify(sanitizeError(new Error('boom')))).issues)
            .toBeUndefined();
    });

    it('should map a rapiq syntax error to a bad request error', () => {
        const input = ParseError.syntaxInvalid();

        const output = sanitizeError(input);

        expect(isBadRequestError(output)).toBeTruthy();
    });

    it('should map a rapiq codec error to a bad request error', () => {
        const input = CodecError.notResolvable('bogus');

        const output = sanitizeError(input);

        expect(isBadRequestError(output)).toBeTruthy();
    });

    it('should keep non-decode rapiq errors internal', () => {
        const input = new SchemaError('The schema foo could not be resolved.');

        const output = sanitizeError(input);

        expect(isInternalError(output)).toBeTruthy();
    });

    it('should answer an unbindable operand (malformed uuid) as a bad request', () => {
        expect(isBadRequestError(sanitizeError(AdapterError.keyValueInvalid('id')))).toBeTruthy();
        // Any other adapter error is server-authored and stays internal.
        expect(isInternalError(sanitizeError(AdapterError.operatorUnsupported('regex')))).toBeTruthy();
    });

    it('should carry the trace of a traced adapter refusal onto the bad request error', () => {
        const valueInvalid = AdapterError.keyValueInvalid('id');
        const valueOutput = sanitizeError(valueInvalid);

        expect(isBadRequestError(valueOutput)).toBeTruthy();
        expect(valueOutput.issues).toEqual(valueInvalid.issues);
        expect(valueOutput.issues.length).toBeGreaterThan(0);

        const comparison = AdapterError.keyComparisonUnsupported('data');
        const comparisonOutput = sanitizeError(comparison);

        expect(isBadRequestError(comparisonOutput)).toBeTruthy();
        expect(comparisonOutput.message).toEqual(comparison.message);
        expect(comparisonOutput.issues).toEqual(comparison.issues);
    });

    it('should keep trace-less rapiq refusals as before', () => {
        // a decode failure without a trace is still the client's
        expect(isBadRequestError(sanitizeError(ParseError.syntaxInvalid('x')))).toBeTruthy();
        // schema/configuration errors and unsupported backend features are not
        expect(isInternalError(sanitizeError(SchemaError.notResolvable('x')))).toBeTruthy();
        expect(isInternalError(sanitizeError(AdapterError.featureUnsupported('filters:or')))).toBeTruthy();
    });

    it('should answer the postgres invalid_text_representation backstop as a bad request', () => {
        expect(isBadRequestError(sanitizeError({ code: '22P02', message: 'invalid input syntax for type uuid' }))).toBeTruthy();
    });

    /**
     * The pass-through branch of `sanitizeError` is `isHubError` — a foreign
     * error matching it would be answered with the foreign error's own `code`,
     * which `httpStatusFromCode` does not know and collapses to 400. Both
     * `@ebec/core`'s BaseError and rapiq's ParseError now carry an `issues`
     * array (rapiq 2.2), so shape alone no longer separates them; only the
     * `@instanceof` chain does.
     */
    it('should not mistake a foreign ebec error for a hub error', () => {
        const input = FiltersParseError.keyNotPermitted('approvalStatus');

        expect(Array.isArray(input.issues)).toBeTruthy();
        expect(isHubError(input)).toBeFalsy();
        expect(sanitizeError(input)).not.toBe(input);
    });

    it('should carry validup issues onto the bad request error', () => {
        const issue = defineIssueItem({
            path: ['name'],
            message: 'The name is invalid.',
        });

        const output = sanitizeError(new ValidupError([issue]));

        expect(isBadRequestError(output)).toBeTruthy();
        expect(output.issues).toEqual([issue]);
    });

    it('should recognise a hub error rehydrated from its JSON form', () => {
        const output = sanitizeError(new ValidupError([]));

        // The `@instanceof` chain serializes to its description strings, so a
        // hub error survives an HTTP hop between services and is still
        // recognised — and passed through — on the far side.
        const rehydrated = JSON.parse(JSON.stringify(output));

        expect(isHubError(rehydrated)).toBeTruthy();
        expect(isBadRequestError(rehydrated)).toBeTruthy();
    });

    it('should map the errors of a repository', () => {
        const conflict = sanitizeError(new RepositoryConflictError({ entity: 'project', cause: new Error('duplicate key') }));

        expect(isEntityConflictError(conflict)).toBeTruthy();
        expect(statusOf(conflict)).toBe(409);
        expect(conflict.message).toBe('An entry with some unique attributes already exists.');

        const notFound = sanitizeError(new RepositoryNotFoundError({ entity: 'project' }));

        expect(isEntityNotFoundError(notFound)).toBeTruthy();
        expect(statusOf(notFound)).toBe(404);
    });

    it('should answer a relation that does not exist with the message of its lookup', () => {
        const cause = new EntityRelationLookupError({
            message: 'Can\'t find project entity by projectId', 
            relation: 'project', 
            columns: ['projectId'], 
        });

        for (const input of [cause, new RepositoryRelationError({ message: 'The project of the analysis does not exist.', cause })]) {
            const output = sanitizeError(input);

            expect(output.code).toBe(HubErrorCode.ENTITY_RELATION_INVALID);
            expect(output.message).toBe(cause.message);
        }
    });

    it('should answer a value the database refuses as a bad request, without the driver message', () => {
        const output = sanitizeError(new RepositoryValidationError({
            entity: 'project',
            property: 'name',
            cause: new Error('Data too long for column: secret-value'),
        }));

        expect(isBadRequestError(output)).toBeTruthy();
        expect(statusOf(output)).toBe(400);
        expect(output.message).toBe('The name of the project is not valid.');
        expect(JSON.stringify(output)).not.toContain('secret-value');
    });

    it('should keep unknown errors internal', () => {
        const output = sanitizeError(new Error('boom'));

        expect(isInternalError(output)).toBeTruthy();
        expect(output.message).toEqual('boom');
    });
    /**
     * An authup `PermissionError` is neither a HubError nor an HTTPError. With
     * issues (the common `evaluationFailed` shape) it used to satisfy validup's
     * shape fallback and answer 400; without issues (`deniedAll`) it fell
     * through to the internal branch and answered 500. Either way a denial
     * never produced 403.
     */
    it.each([
        ['evaluationFailed with issues', PermissionError.evaluationFailed('node_create', [
            defineIssueItem({ path: [], message: 'The permission node_create was not granted.' }),
        ])],
        ['evaluationFailed without issues', PermissionError.evaluationFailed('node_create')],
        ['deniedAll', PermissionError.deniedAll(['node_create', 'node_update'])],
    ])('should answer an authup permission error (%s) with 403', (_label, input) => {
        const output = sanitizeError(input);

        expect(isHubError(output)).toBeTruthy();
        expect(output.code).toEqual(input.code);
        expect(statusOf(output)).toEqual(403);
    });

    it('should keep the issues of an authup permission error', () => {
        const issue = defineIssueItem({ path: [], message: 'The permission node_create was not granted.' });
        const output = sanitizeError(PermissionError.evaluationFailed('node_create', [issue]));

        expect(output.code).toEqual(HubErrorCode.PERMISSION_EVALUATION_FAILED);
        expect(output.issues).toHaveLength(1);
        expect(output.issues[0]).toMatchObject({ message: issue.message });
    });

    it('should answer a stale authorization catalog as an internal error', () => {
        const output = sanitizeError(new AuthorizationCatalogStaleError('stale'));

        expect(isInternalError(output)).toBeTruthy();
        expect(statusOf(output)).toEqual(500);
    });

    /**
     * Every other authup error keeps authup's code AND status — including
     * codes hub's own table does not know, which used to collapse to 400/500.
     */
    it.each([
        ['a dead bearer', JWTError.expired(), 401],
        ['a throttle', new AuthupError({ code: 'login_attempt_throttled' }), 429],
        ['an upstream failure', new AuthupError({ code: 'upstream_error' }), 502],
    ])('should answer %s with authup\'s status', (_label, input, status) => {
        const output = sanitizeError(input);

        expect(output.code).toEqual(input.code);
        expect(statusOf(output)).toEqual(status);
    });

    it('should answer an outbound request that timed out with 504', () => {
        const input = createClientError({
            code: ClientErrorCode.CONNECTION_TIMEOUT,
            request: { method: 'GET', url: 'http://telemetry.internal/logs' },
        });

        const output = sanitizeError(input);

        expect(output.code).toEqual(HubErrorCode.UPSTREAM_TIMEOUT);
        expect(statusOf(output)).toEqual(504);
        expect(output.message).not.toContain('telemetry.internal');
    });

    it('should not answer an aborted outbound request with 504', () => {
        const input = createClientError({
            code: ClientErrorCode.CONNECTION_ABORTED,
            request: { method: 'GET', url: 'http://telemetry.internal/logs' },
        });

        expect(statusOf(sanitizeError(input))).not.toEqual(504);
    });

    it('should answer a domain validation error with 400 and keep its issues', () => {
        const issue = defineIssueItem({ path: ['to'], message: 'The recipient is unknown.' });
        const input = new ValidationError({ message: 'The message is invalid.', issues: [issue] });

        const output = sanitizeError(input);

        expect(output).toBe(input);
        expect(output.code).toEqual(HubErrorCode.BAD_REQUEST);
        expect(statusOf(output)).toEqual(400);
        expect(output.issues).toHaveLength(1);
        expect(output.issues[0]).toMatchObject({ message: issue.message });
    });

    it('should recognize a validation error after a JSON round trip', () => {
        const rehydrated = JSON.parse(JSON.stringify(new ValidationError('invalid')));

        expect(isValidationError(rehydrated)).toBeTruthy();
        // ValidationError and BadRequestError share ErrorCode.BAD_REQUEST, so
        // the code-level fallback of each guard accepts the sibling.
        expect(isBadRequestError(rehydrated)).toBeTruthy();
        expect(isValidationError(new BadRequestError('invalid'))).toBeTruthy();
        expect(isValidationError(new InternalError('boom'))).toBeFalsy();
    });
});
