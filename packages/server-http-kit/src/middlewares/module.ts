/*
 * Copyright (c) 2024.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { App } from 'routup';
import { mountAuthorizationMiddleware } from './authup';
import { boolableToObject } from '../utils';
import { mountBasicMiddleware } from './basic';
import { mountCorsMiddleware } from './cors';
import { mountDecoratorsMiddleware } from './decorators';
import { mountEntityEventContextMiddleware } from './entity-event-context';
import { mountPrometheusMiddleware } from './prometheus';
import { isAddressKeyTrusted, mountAuthenticationRateLimiterMiddleware, mountRateLimiterMiddleware } from './rate-limit';
import { mountSwaggerMiddleware } from './swagger';
import type { MiddlewareMountOptions } from './types';

export function mountMiddlewares(
    app: App,
    options: MiddlewareMountOptions = {},
) {
    // First, so requests the middlewares below reject (401, 429, a
    // preflight) are measured too.
    if (options.prometheus) {
        mountPrometheusMiddleware(app);
    }

    if (options.cors) {
        mountCorsMiddleware(app);
    }

    if (options.basic) {
        mountBasicMiddleware(app);
    }

    // Before authorization: bounds failed authentications per address, when
    // the address cannot be forged.
    if (options.rateLimit && isAddressKeyTrusted(options.rateLimit)) {
        mountAuthenticationRateLimiterMiddleware(app);
    }

    if (options.authorization) {
        mountAuthorizationMiddleware(app, options.authorization);
    }

    // After authorization: the actor has to be known.
    mountEntityEventContextMiddleware(app);

    if (options.rateLimit) {
        mountRateLimiterMiddleware(app);
    }

    if (options.swagger) {
        mountSwaggerMiddleware(app, boolableToObject(options.swagger));
    }

    if (options.decorators) {
        mountDecoratorsMiddleware(app, options.decorators);
    }
}
