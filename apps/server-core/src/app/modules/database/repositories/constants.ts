/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

/**
 * Rows per chunk of a removeMany(). The subscribers publish an entity event
 * per row and typeorm starts all hooks of one chunk at once, so an unchunked
 * remove of thousands of rows exhausts the broker's channels (#2100). The
 * chunks still run in one transaction.
 */
export const REMOVE_MANY_CHUNK_SIZE = 100;
