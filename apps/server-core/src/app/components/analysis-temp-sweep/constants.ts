/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

/**
 * The mutex an analysis TEMP sweep holds, so replicas sweeping at once do not
 * clear the same buckets twice. Keep it stable across releases: a renamed lock
 * is a different mutex.
 */
export const ANALYSIS_TEMP_SWEEP_DATABASE_LOCK = 'server-core:analysis-temp-sweep';
