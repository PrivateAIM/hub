/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { IEnvix } from 'envix';
import { envix } from 'envix';

/**
 * Read an integer environment variable strictly.
 *
 * An unset or blank variable yields the default. A set value that is not a
 * plain decimal integer (`1.5`, `30s`, `1e3`) throws envix's
 * `InvalidValueError`, which names the key but not the value, instead of
 * being truncated (envix's lenient parse) or replaced by the default
 * (envix's strict parse without `required`).
 *
 * `source` is the envix instance to read from, the runtime environment by
 * default.
 */
export function readIntStrict(key: string, defaultValue?: undefined, source?: IEnvix): number | undefined;
export function readIntStrict(key: string, defaultValue: number, source?: IEnvix): number;
export function readIntStrict(key: string, defaultValue?: number, source: IEnvix = envix): number | undefined {
    const raw = source.read(key);

    if (typeof raw === 'undefined' || raw.trim().length === 0) {
        return defaultValue;
    }

    return source.readInt(key, { strict: true, required: true });
}
