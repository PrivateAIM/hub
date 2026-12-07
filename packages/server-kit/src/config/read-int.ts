/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { InvalidValueError, read, toInt } from 'envix';

/**
 * Read an integer environment variable strictly.
 *
 * An unset or blank variable yields the default. A set value that is not a
 * plain decimal integer (`1.5`, `30s`, `1e3`) throws, instead of being
 * truncated (envix's lenient parse) or replaced by the default (envix's
 * strict parse without `required`).
 */
export function readIntStrict(key: string): number | undefined;
export function readIntStrict(key: string, defaultValue: number): number;
export function readIntStrict(key: string, defaultValue?: number): number | undefined {
    const raw = read(key);

    if (typeof raw === 'undefined' || raw.trim().length === 0) {
        return defaultValue;
    }

    const value = toInt(raw, { strict: true });

    if (typeof value === 'undefined') {
        throw new InvalidValueError({
            message: `The environment variable ${key} must be an integer, got "${raw}".`,
            keys: [key],
        });
    }

    return value;
}
