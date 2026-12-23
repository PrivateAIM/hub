/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { runWithEntityEventContext } from '@privateaim/server-kit';
import type { App } from 'routup';
import { defineCoreHandler } from 'routup';
import { buildEntityEventContext } from '../request';

/**
 * Attribute the entity events of every write below to the actor and the
 * request. Mount it after the authorization middleware.
 */
export function mountEntityEventContextMiddleware(app: App) {
    app.use(defineCoreHandler((event) => runWithEntityEventContext(
        buildEntityEventContext(event),
        () => event.next(),
    )));
}
