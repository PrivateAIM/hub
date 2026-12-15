/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

const LIMIT = 5;

const buildKey = (userId: string) => `flame:realms:recent:${userId}`;

/**
 * The ids of the realms a user managed last, newest first, in this browser.
 * Ids only, kept per user: the names are read anew, so a deleted realm drops
 * out, and another user of the browser learns nothing from them.
 */
export function readRecentRealms(userId: string) : string[] {
    try {
        const value : unknown = JSON.parse(localStorage.getItem(buildKey(userId)) ?? '[]');

        return Array.isArray(value) ? value.filter((el) => typeof el === 'string') : [];
    } catch {
        return [];
    }
}

/** Put `ids` in front of the remembered ones, the last one first. */
export function rememberRealms(userId: string, ...ids: string[]) {
    const next = [...new Set([...ids.toReversed(), ...readRecentRealms(userId)])];

    try {
        localStorage.setItem(buildKey(userId), JSON.stringify(next.slice(0, LIMIT)));
    } catch {
        // storage is off or full: nothing is remembered
    }
}
