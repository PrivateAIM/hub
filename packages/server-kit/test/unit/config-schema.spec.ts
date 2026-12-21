/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { ConfigError, defineConfig } from 'confinity';
import { describe, expect, it } from 'vitest';
import type { BaseServerConfig } from '../../src';
import { BaseServerConfigSchema } from '../../src';

type SharedConfig = Pick<BaseServerConfig, keyof typeof BaseServerConfigSchema>;

const config = defineConfig<SharedConfig>({ schema: BaseServerConfigSchema });

async function load(env: Record<string, string>) {
    const { data } = await config.load({ env });

    return data;
}

async function refuse(env: Record<string, string>) : Promise<ConfigError> {
    const error = await config.load({ env }).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ConfigError);

    return error as ConfigError;
}

describe('BaseServerConfigSchema', () => {
    it('applies the defaults', async () => {
        expect(await load({})).toEqual({
            env: 'development',
            port: 3000,
            realm: 'master',
            clientId: 'system',
            clientSecret: 'start123',
            trustProxy: undefined,
            shutdownDelay: 0,
            authupDecisionPoint: false,
        });
    });

    it('reads the AuthZEN decision point opt-in and refuses an unrecognized value', async () => {
        expect((await load({ AUTHUP_DECISION_POINT: 'true' })).authupDecisionPoint).toBe(true);
        expect((await load({ AUTHUP_DECISION_POINT: 'false' })).authupDecisionPoint).toBe(false);

        const error = await refuse({ AUTHUP_DECISION_POINT: 'enabled' });

        expect(error.issues).toEqual([expect.objectContaining({ env: 'AUTHUP_DECISION_POINT' })]);
    });

    it('reads a plain integer', async () => {
        expect((await load({ PORT: '30' })).port).toBe(30);
        expect((await load({ SHUTDOWN_DELAY: ' 12 ' })).shutdownDelay).toBe(12);
    });

    it('falls back to the default when an integer variable is blank', async () => {
        expect((await load({ PORT: '  ' })).port).toBe(3000);
    });

    it.each(['1.5', '30s', '1e3', '0x10', 'abc', '9'.repeat(20)])('refuses PORT=%j instead of truncating it or using the default', async (raw) => {
        const error = await refuse({ PORT: raw });

        expect(error.issues).toEqual([expect.objectContaining({
            path: 'port', 
            env: 'PORT', 
            code: 'env', 
        })]);
    });

    it('does not echo a malformed value in the error', async () => {
        const error = await refuse({ PORT: 'secret-30s', CLIENT_SECRET: '' });

        expect(error.message).toContain('PORT');
        expect(error.message).toContain('CLIENT_SECRET');
        expect(error.message).not.toContain('secret-30s');
    });

    it('refuses a blank string variable', async () => {
        const error = await refuse({ NODE_ENV: '' });

        expect(error.issues).toEqual([expect.objectContaining({ env: 'NODE_ENV', code: 'env' })]);
    });

    it('canonicalizes TRUST_PROXY', async () => {
        expect((await load({ TRUST_PROXY: '1' })).trustProxy).toBe(1);
        expect((await load({ TRUST_PROXY: 'off' })).trustProxy).toBe(false);
        expect((await load({ TRUST_PROXY: ' 10.0.0.0/8 , LOOPBACK ' })).trustProxy).toEqual(['10.0.0.0/8', 'loopback']);
        expect((await load({ TRUST_PROXY: ' ' })).trustProxy).toBeUndefined();
    });

    it('reports a TRUST_PROXY hop count beyond the safe integer range', async () => {
        const raw = '9'.repeat(400);
        const error = await refuse({ TRUST_PROXY: raw });

        expect(error.issues).toEqual([expect.objectContaining({ env: 'TRUST_PROXY', code: 'env' })]);
        expect(error.message).not.toContain(raw);
    });

    it('refuses a value the validator rejects', async () => {
        const error = await refuse({ PORT: '70000', SHUTDOWN_DELAY: '3601' });

        expect(error.issues.map((issue) => [issue.env, issue.code])).toEqual([
            ['PORT', 'invalid'],
            ['SHUTDOWN_DELAY', 'invalid'],
        ]);
    });
});
