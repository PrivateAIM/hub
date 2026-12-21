/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { ConfigError } from 'confinity';
import { describe, expect, it } from 'vitest';
import { EVENT_RETENTION_DAYS_DEFAULT } from '../../../../../src/core/entities/event/constants.ts';
import { readConfig } from '../../../../../src/app/modules/config/read.ts';

describe('readConfig', () => {
    it('should apply the defaults', async () => {
        const config = await readConfig({ env: {} });

        expect(config).toMatchObject({
            port: 3000,
            publicURL: 'http://localhost:3000',
            eventRetentionDays: EVENT_RETENTION_DAYS_DEFAULT,
            shutdownDelay: 0,
        });
        expect(config.victoriaLogsURL).toBeUndefined();
    });

    it('should read the VictoriaLogs URLs', async () => {
        const config = await readConfig({ env: { VICTORIA_LOGS_URL: 'http://victoria.test/' } });

        expect(config.victoriaLogsURL).toBe('http://victoria.test/');
    });

    it('should refuse a retention beyond a century', async () => {
        await expect(readConfig({ env: { EVENT_RETENTION_DAYS: '36501' } })).rejects.toThrow(ConfigError);
    });
});
