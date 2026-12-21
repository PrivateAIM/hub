/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

export type RecordPermissionCheckContext = {
    /** One permission name, or several of which any suffices. */
    name: string | string[],
    /** The record's realm; `null` for a record of no realm. */
    realmId: string | null,
};
