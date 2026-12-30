/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

/** The values in the URL, by filter of the panel. */
export type AnalysisFilterValues = Partial<
    Record<'q' | 'in' | 'status' | 'stage' | 'node' | 'creator' | 'realm', string>
>;

export type AnalysisFilterContext = {
    /** The rows of the list: analyses, or the requests of analyses to nodes. */
    target?: 'analysis' | 'request',
    /** The signed-in user. */
    userId?: string,
};
