/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { ConfigError } from 'confinity';
import { describe, expect, it } from 'vitest';
import { normalizeConfig } from '../../../../../src/app/modules/config/normalize.ts';
import { readConfig } from '../../../../../src/app/modules/config/read.ts';

/**
 * An environment holding only `values`: a PORT or sweep setting of the shell
 * running the suite cannot change the result.
 */
function readConfigFromEnv(values: Record<string, string> = {}) {
    return readConfig({ env: values });
}

describe('analysis TEMP sweep config', () => {
    it('should default to 7 days at 02:00', async () => {
        const config = await readConfigFromEnv();

        expect(config.analysisTempSweepDays).toBe(7);
        expect(config.analysisTempSweepSchedule).toBe('0 2 * * *');
    });

    it('should accept 0 to turn the sweep off', async () => {
        const config = await readConfigFromEnv({ ANALYSIS_TEMP_SWEEP_DAYS: '0' });

        expect(config.analysisTempSweepDays).toBe(0);
    });

    it('should read a custom schedule', async () => {
        const config = await readConfigFromEnv({ ANALYSIS_TEMP_SWEEP_SCHEDULE: '30 3 * * *' });

        expect(config.analysisTempSweepSchedule).toBe('30 3 * * *');
    });

    it('should refuse a fractional or suffixed value', async () => {
        await expect(readConfigFromEnv({ ANALYSIS_TEMP_SWEEP_DAYS: '1.5' })).rejects.toThrow(ConfigError);
        await expect(readConfigFromEnv({ ANALYSIS_TEMP_SWEEP_DAYS: '7d' })).rejects.toThrow(ConfigError);
    });

    it('should refuse more than 3650 days', async () => {
        await expect(normalizeConfig({ analysisTempSweepDays: 3651 })).rejects.toThrow();
    });
});
