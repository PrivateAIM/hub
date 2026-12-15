/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

export type MigrationGenerateConnection = {
    type: 'postgres' | 'mysql',
    host: string,
    port: number,
    username: string,
    password: string,
    database: string,
    /** Driver options (`DataSourceOptions.extra`). */
    extra?: Record<string, unknown>,
};
