/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { ValidatorGroup } from '@privateaim/kit';
import { isValidupError } from 'validup';
import { describe, expect, it } from 'vitest';
import { AnalysisValidator } from '../../src';

describe('AnalysisValidator imageCommandArguments', () => {
    const validator = new AnalysisValidator();

    it('writes null through and leaves an absent key absent', async () => {
        await expect(validator.run({ imageCommandArguments: null }, { group: ValidatorGroup.UPDATE }))
            .resolves.toEqual({ imageCommandArguments: null });
        await expect(validator.run({}, { group: ValidatorGroup.UPDATE }))
            .resolves.toEqual({});
    });

    it('accepts a list of arguments', async () => {
        const input = { imageCommandArguments: [{ value: '--flag', position: 'before' as const }, { value: 'main.py' }] };

        await expect(validator.run(input, { group: ValidatorGroup.UPDATE })).resolves.toEqual(input);
    });

    it('reports every invalid argument under its index', async () => {
        const error = await validator.run(
            { imageCommandArguments: [{ value: '--flag' }, { value: 'x' }, { value: 'y' }] },
            { group: ValidatorGroup.UPDATE },
        ).catch((e: unknown) => e);

        expect(isValidupError(error)).toBe(true);
        expect(error).toMatchObject({
            issues: [{
                path: ['imageCommandArguments'],
                issues: [
                    { path: ['imageCommandArguments', 1, 'value'] },
                    { path: ['imageCommandArguments', 2, 'value'] },
                ],
            }],
        });
    });

    it('refuses a value that is no list', async () => {
        const input : Record<string, any> = { imageCommandArguments: '--flag' };

        await expect(validator.run(input, { group: ValidatorGroup.UPDATE }))
            .rejects.toSatisfy(isValidupError);
    });
});
