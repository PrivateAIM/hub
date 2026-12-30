/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

/**
 * A list request, made with the page it is handed: only the total of the
 * answer is read.
 */
export type EntityCountQuery = (
    page: { pagination: { limit: number } },
) => Promise<{ meta: { total?: number } }>;

export type EntityCountsOptions<K extends string> = {
    /** Read on every load, so the queries follow the scope of the caller. */
    queries: () => Partial<Record<K, EntityCountQuery>>,
    /**
     * What the numbers are about, e.g. a realm id. Once it changed, the next
     * load clears the old numbers first.
     */
    scope?: () => string,
    /** Called once per lasting failure, never for a 403. */
    onError?: (error: unknown) => void,
};
