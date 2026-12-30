/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

/** What a list tells its slots about its last load. */
export type ListState = { busy: boolean, meta: { total?: number } };

export type CollectionList = {
    busy?: boolean,
    load: (input: any) => Promise<void>,
};
