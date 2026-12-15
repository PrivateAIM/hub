/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { describe, expect, it } from 'vitest';
import { readMigrationGenerateConnections } from '../../src/index.ts';

const env = {
    MIGRATION_POSTGRES_URL: 'postgresql://postgres:p%40ss@db.internal:6543/hub_migrations',
    MIGRATION_MYSQL_URL: 'mysql://root:secret@127.0.0.1/hub_migrations',
};

describe('readMigrationGenerateConnections', () => {
    it('reads host, port, credentials and database from the URLs', () => {
        expect(readMigrationGenerateConnections(env)).toEqual([
            {
                type: 'postgres',
                host: 'db.internal',
                port: 6543,
                username: 'postgres',
                password: 'p@ss',
                database: 'hub_migrations',
            },
            {
                type: 'mysql',
                host: '127.0.0.1',
                port: 3306,
                username: 'root',
                password: 'secret',
                database: 'hub_migrations',
                // A plain local MySQL: mysql2 needs the RSA key retrieval opt-in.
                extra: { allowPublicKeyRetrieval: true },
            },
        ]);
    });

    it('refuses to run without both URLs, naming the missing one', () => {
        expect(() => readMigrationGenerateConnections({})).toThrow(/MIGRATION_POSTGRES_URL=.*\n.*MIGRATION_MYSQL_URL=/);
        expect(() => readMigrationGenerateConnections({ MIGRATION_POSTGRES_URL: env.MIGRATION_POSTGRES_URL }))
            .toThrow(/MIGRATION_MYSQL_URL=mysql:\/\/root:start123@localhost:3306\/migrations/);
    });

    it.each([
        ['MIGRATION_POSTGRES_URL', 'postgres://postgres:x@localhost:5432'],
        ['MIGRATION_POSTGRES_URL', 'postgres://postgres:x@localhost:5432/'],
        ['MIGRATION_MYSQL_URL', 'mysql://root:x@localhost/a/b'],
    ])('refuses %s without exactly one database name (%s)', (key, value) => {
        expect(() => readMigrationGenerateConnections({ ...env, [key]: value })).toThrow(/must name the database/);
    });

    it.each([
        'postgres:///app',
        'postgres://postgres:x@/app',
    ])('refuses a URL without a host (%s)', (value) => {
        expect(() => readMigrationGenerateConnections({ ...env, MIGRATION_POSTGRES_URL: value })).toThrow(/MIGRATION_POSTGRES_URL/);
    });

    it('accepts a host without a port or credentials', () => {
        const [postgres] = readMigrationGenerateConnections({ ...env, MIGRATION_POSTGRES_URL: 'postgres://db.internal/app' });

        expect(postgres).toMatchObject({
            host: 'db.internal', 
            port: 5432, 
            database: 'app', 
        });
    });

    it('passes an IPv6 host without brackets', () => {
        const [postgres] = readMigrationGenerateConnections({ ...env, MIGRATION_POSTGRES_URL: 'postgres://postgres:x@[::1]:5432/app' });

        expect(postgres.host).toBe('::1');
    });

    it('refuses a URL of the wrong dialect', () => {
        expect(() => readMigrationGenerateConnections({ ...env, MIGRATION_MYSQL_URL: env.MIGRATION_POSTGRES_URL }))
            .toThrow(/MIGRATION_MYSQL_URL must use mysql:/);
    });

    it('refuses a malformed URL', () => {
        expect(() => readMigrationGenerateConnections({ ...env, MIGRATION_POSTGRES_URL: 'localhost:5432' }))
            .toThrow(/MIGRATION_POSTGRES_URL/);
    });
});
