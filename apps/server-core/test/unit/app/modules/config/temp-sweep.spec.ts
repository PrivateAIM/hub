/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
} from 'vitest';
import { normalizeConfig } from '../../../../../src/app/modules/config/normalize.ts';
import { readConfigFromEnv } from '../../../../../src/app/modules/config/read.ts';

function clearEnv() {
    delete process.env.ANALYSIS_TEMP_SWEEP_DAYS;
    delete process.env.ANALYSIS_TEMP_SWEEP_SCHEDULE;
}

describe('analysis TEMP sweep config', () => {
    // also before: a value set by the shell or another suite would change the defaults.
    beforeEach(clearEnv);
    afterEach(clearEnv);

    it('should default to 7 days at 02:00', async () => {
        const config = await normalizeConfig(readConfigFromEnv());

        expect(config.analysisTempSweepDays).toBe(7);
        expect(config.analysisTempSweepSchedule).toBe('0 2 * * *');
    });

    it('should accept 0 to turn the sweep off', async () => {
        process.env.ANALYSIS_TEMP_SWEEP_DAYS = '0';

        const config = await normalizeConfig(readConfigFromEnv());

        expect(config.analysisTempSweepDays).toBe(0);
    });

    it('should read a custom schedule', async () => {
        process.env.ANALYSIS_TEMP_SWEEP_SCHEDULE = '30 3 * * *';

        const config = await normalizeConfig(readConfigFromEnv());

        expect(config.analysisTempSweepSchedule).toBe('30 3 * * *');
    });

    it('should refuse a fractional or suffixed value', () => {
        process.env.ANALYSIS_TEMP_SWEEP_DAYS = '1.5';
        expect(() => readConfigFromEnv()).toThrow();

        process.env.ANALYSIS_TEMP_SWEEP_DAYS = '7d';
        expect(() => readConfigFromEnv()).toThrow();
    });

    it('should refuse more than 3650 days', async () => {
        await expect(normalizeConfig({ analysisTempSweepDays: 3651 })).rejects.toThrow();
    });
});
