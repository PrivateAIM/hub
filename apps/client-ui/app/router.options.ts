/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { RouterConfig } from '@nuxt/schema';
import { admin } from '../config/admin';

export default { routes: (routes) => [...routes, ...admin.routes] } satisfies RouterConfig;
