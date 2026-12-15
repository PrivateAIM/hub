/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { ClientError } from 'hapic';
import { isObject, redactClientError } from 'hapic';

/**
 * The client's default `errorTransform`: hapic's `redactClientError` (no
 * request headers, body or URL query), keeping the server's own message
 * (`response.data.message`) or, without a response, the cause's message,
 * which the redaction would replace by the status line.
 */
export function transformClientError(error: ClientError) : ClientError {
    const output = redactClientError(error);

    const data = output.response?.data;

    if (isObject(data) && typeof data.message === 'string') {
        output.message = data.message;
    } else if (!output.response && error.cause instanceof Error && error.cause.message) {
        output.message = `${error.cause.message} (${output.message})`;
    }

    return output;
}
