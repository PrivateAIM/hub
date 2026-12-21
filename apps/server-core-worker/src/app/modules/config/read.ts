/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { ConfigLoadOptions } from 'confinity';
import { defineConfig } from 'confinity';
import { ConfigSchema } from './schema.ts';
import type { Config, ConfigRequiredKey } from './types.ts';

const config = defineConfig<Config, ConfigRequiredKey>({ schema: ConfigSchema });

/**
 * Read the configuration from `env` (the runtime environment by default)
 * and `overrides`; throws confinity's `ConfigError` naming every bad key.
 */
export async function readConfig(options: Pick<ConfigLoadOptions<Config>, 'env' | 'overrides'> = {}): Promise<Config> {
    const { data } = await config.load(options);

    return data;
}
