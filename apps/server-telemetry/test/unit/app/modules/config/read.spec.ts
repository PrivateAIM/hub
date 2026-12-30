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
    it('should read the VictoriaLogs URLs', async () => {
        const config = await readConfig({ env: { VICTORIA_LOGS_URL: 'http://victoria.test/' } });

        expect(config.victoriaLogsURL).toBe('http://victoria.test/');
    });

    it('should refuse a retention beyond a century', async () => {
        await expect(readConfig({ env: { EVENT_RETENTION_DAYS: '36501' } })).rejects.toThrow(ConfigError);
    });
});
