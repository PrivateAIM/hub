/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { markInstanceof } from '@ebec/core';
import { ErrorCode } from '../constants.ts';
import { HubError } from '../module.ts';
import type { HubErrorOptions } from '../types.ts';

export const VALIDATION_ERROR_INSTANCE = Symbol.for('@privateaim/errors/ValidationError');

/**
 * Invalid input rejected by domain code. Deliberately NOT named after an HTTP
 * status: `core/` stays transport-agnostic, and the HTTP adapter maps its
 * `ErrorCode.BAD_REQUEST` to 400 (`httpStatusFromCode`). Prefer it over
 * `BadRequestError` in `core/**`. Mirrors `@authup/errors`.
 */
export class ValidationError extends HubError {
    constructor(input?: string | HubErrorOptions) {
        const options: HubErrorOptions = typeof input === 'string' ? { message: input } : (input ?? {});

        super({
            ...options,
            code: ErrorCode.BAD_REQUEST,
        });
        markInstanceof(this, VALIDATION_ERROR_INSTANCE);
    }
}
