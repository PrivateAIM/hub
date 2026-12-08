/*
 * Copyright (c) 2024-2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { basic } from '@routup/basic';
import type { App } from 'routup';

/**
 * Upper bound of a JSON request body, in bytes (#2041). @routup/body counts it
 * after decompression, so it also bounds a gzip/br/deflate body. It matches
 * Socket.IO's default `maxHttpBufferSize`, the bound the legacy node relay has
 * always had. Bulk data goes through the streamed multipart bucket upload.
 */
export const JSON_BODY_LIMIT = 1024 * 1024;

/**
 * Form bodies stay unparsed: no endpoint takes one, and parsing them would let
 * a cross-site form POST reach a cookie-authenticated route.
 */
export function mountBasicMiddleware(app: App) {
    // basic() enables cookie and query parsing only when given no options
    // at all, so both are named once body options are passed.
    app.use(basic({
        body: {
            json: { limit: JSON_BODY_LIMIT },
            urlEncoded: false,
        },
        cookie: true,
        query: true,
    }));
}
