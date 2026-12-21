/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { ConfigError } from 'confinity';
import { describe, expect, it } from 'vitest';
import { readConfig } from '../../../../../src/app/modules/config/read.ts';

describe('readConfig', () => {
    it('should derive the public URL from the port', async () => {
        expect((await readConfig({ env: {} })).publicURL).toBe('http://127.0.0.1:3000/');
        expect((await readConfig({ env: { PORT: '4000' } })).publicURL).toBe('http://127.0.0.1:4000/');
        expect((await readConfig({ env: { PUBLIC_URL: 'https://hub.test/' } })).publicURL).toBe('https://hub.test/');
    });

    it('should read a connection string or a boolean word', async () => {
        expect((await readConfig({ env: {} })).redisConnectionString).toBeUndefined();
        expect((await readConfig({ env: { REDIS_CONNECTION_STRING: 'true' } })).redisConnectionString).toBe('redis://127.0.0.1');
        expect((await readConfig({ env: { REDIS_CONNECTION_STRING: 'false' } })).redisConnectionString).toBeUndefined();
        expect((await readConfig({ env: { RABBITMQ_CONNECTION_STRING: 'amqp://broker.test' } })).rabbitMqConnectionString)
            .toBe('amqp://broker.test');
        expect((await readConfig({ env: { RABBITMQ_CONNECTION_STRING: '1' } })).rabbitMqConnectionString)
            .toBe('amqp://root:start123@127.0.0.1');
    });

    it('should read an approval toggle leniently', async () => {
        expect((await readConfig({ env: {} })).skipProjectApproval).toBe(false);
        expect((await readConfig({ env: { SKIP_PROJECT_APPROVAL: 'true' } })).skipProjectApproval).toBe(true);
        expect((await readConfig({ env: { SKIP_ANALYSIS_APPROVAL: 'enabled' } })).skipAnalysisApproval).toBe(false);
    });

    it('should report every bad variable at once, without its value', async () => {
        const error = await readConfig({ env: { AUTHUP_URL: 'not-a-url', PORT: 'secret-30s' } }).catch((e: unknown) => e);

        expect(error).toBeInstanceOf(ConfigError);
        expect((error as ConfigError).issues.map((issue) => issue.env)).toEqual(['PORT', 'AUTHUP_URL']);
        expect((error as ConfigError).message).not.toContain('secret-30s');
        expect((error as ConfigError).message).not.toContain('not-a-url');
    });
});
