/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { ConfigError } from 'confinity';
import { describe, expect, it } from 'vitest';
import { readConfig } from '../../../../../src/app/modules/config/read.ts';

const ENV = {
    CORE_URL: 'http://core.test/',
    AUTHUP_URL: 'http://authup.test/',
    STORAGE_URL: 'http://storage.test/',
};

describe('readConfig', () => {
    it('should apply the defaults', async () => {
        const config = await readConfig({ env: ENV });

        expect(config).toMatchObject({
            coreURL: ENV.CORE_URL,
            authupURL: ENV.AUTHUP_URL,
            storageURL: ENV.STORAGE_URL,
            port: 3000,
            rabbitMqConnectionString: 'amqp://root:start123@127.0.0.1',
            dockerOperationTimeout: 3600,
            dockerDaemonWaitTimeout: 30,
        });
        expect(config.trustProxy).toBeUndefined();
        expect(config.shutdownDelay).toBeUndefined();
    });

    it('should not read TRUST_PROXY or SHUTDOWN_DELAY', async () => {
        const config = await readConfig({
            env: {
                ...ENV, 
                TRUST_PROXY: '1', 
                SHUTDOWN_DELAY: '5', 
            }, 
        });

        expect(config.trustProxy).toBeUndefined();
        expect(config.shutdownDelay).toBeUndefined();
    });

    it('should require the service URLs', async () => {
        const error = await readConfig({ env: {} }).catch((e: unknown) => e);

        expect(error).toBeInstanceOf(ConfigError);
        expect((error as ConfigError).issues.map((issue) => [issue.env, issue.code])).toEqual([
            ['CORE_URL', 'required'],
            ['AUTHUP_URL', 'required'],
            ['STORAGE_URL', 'required'],
        ]);
    });
});
