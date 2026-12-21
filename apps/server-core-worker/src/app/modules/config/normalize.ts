/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { readConfig } from './read.ts';
import type { Config } from './types.ts';

/**
 * Validate `input` and fill in the defaults, without reading the environment.
 */
export async function normalizeConfig(input: Partial<Config>): Promise<Config> {
    return readConfig({ env: {}, overrides: input });
}
