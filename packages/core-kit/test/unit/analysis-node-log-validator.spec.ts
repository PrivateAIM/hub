/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { LogLevel } from '@privateaim/telemetry-kit';
import { randomUUID } from 'node:crypto';
import { isValidupError } from 'validup';
import { describe, expect, it } from 'vitest';
import { AnalysisNodeLogValidator } from '../../src/domains/analysis-node-log/validator';

describe('AnalysisNodeLogValidator ids', () => {
    const validator = new AnalysisNodeLogValidator();
    const base = { message: 'started', level: LogLevel.ERROR };

    it('accepts v4 and v7 ids', async () => {
        for (const id of [randomUUID(), '01a27a92-7ae6-7963-8c04-1a1bd2e08a70']) {
            await expect(validator.run({
                ...base, 
                nodeId: id, 
                analysisId: id, 
            })).resolves.toMatchObject({ nodeId: id, analysisId: id });
        }
    });

    it.each(['nodeId', 'analysisId'])('rejects a %s that is no uuid', async (key) => {
        await expect(validator.run({
            ...base,
            nodeId: randomUUID(),
            analysisId: randomUUID(),
            [key]: 'foo',
        })).rejects.toSatisfy(isValidupError);
    });
});
