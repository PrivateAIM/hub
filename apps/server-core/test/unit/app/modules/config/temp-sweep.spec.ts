/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { Envix, InvalidValueError } from 'envix';
import { describe, expect, it } from 'vitest';
import { normalizeConfig } from '../../../../../src/app/modules/config/normalize.ts';
import { readConfigFromEnv } from '../../../../../src/app/modules/config/read.ts';

/**
 * An environment holding only `values`: a PORT or sweep setting of the shell
 * running the suite cannot change the result.
 */
function createEnv(values: Record<string, string> = {}): Envix {
    return new Envix({ read: (key) => values[key] });
}

describe('analysis TEMP sweep config', () => {
    it('should default to 7 days at 02:00', async () => {
        const config = await normalizeConfig(readConfigFromEnv(createEnv()));

        expect(config.analysisTempSweepDays).toBe(7);
        expect(config.analysisTempSweepSchedule).toBe('0 2 * * *');
    });

    it('should accept 0 to turn the sweep off', async () => {
        const config = await normalizeConfig(readConfigFromEnv(createEnv({ ANALYSIS_TEMP_SWEEP_DAYS: '0' })));

        expect(config.analysisTempSweepDays).toBe(0);
    });

    it('should read a custom schedule', async () => {
        const config = await normalizeConfig(readConfigFromEnv(createEnv({ ANALYSIS_TEMP_SWEEP_SCHEDULE: '30 3 * * *' })));

        expect(config.analysisTempSweepSchedule).toBe('30 3 * * *');
    });

    it('should refuse a fractional or suffixed value', () => {
        expect(() => readConfigFromEnv(createEnv({ ANALYSIS_TEMP_SWEEP_DAYS: '1.5' }))).toThrow(InvalidValueError);
        expect(() => readConfigFromEnv(createEnv({ ANALYSIS_TEMP_SWEEP_DAYS: '7d' }))).toThrow(InvalidValueError);
    });

    it('should refuse more than 3650 days', async () => {
        await expect(normalizeConfig({ analysisTempSweepDays: 3651 })).rejects.toThrow();
    });
});
