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
    it('should apply the defaults', async () => {
        expect(await readConfig({ env: { REDIS_CONNECTION_STRING: 'redis://redis.test' } })).toMatchObject({
            port: 3000,
            authupURL: 'http://127.0.0.1:3010/',
            redisConnectionString: 'redis://redis.test',
            shutdownDelay: 0,
        });
    });

    it('should require REDIS_CONNECTION_STRING', async () => {
        const error = await readConfig({ env: {} }).catch((e: unknown) => e);

        expect(error).toBeInstanceOf(ConfigError);
        expect((error as ConfigError).issues).toEqual([
            expect.objectContaining({ env: 'REDIS_CONNECTION_STRING', code: 'required' }),
        ]);
    });
});
