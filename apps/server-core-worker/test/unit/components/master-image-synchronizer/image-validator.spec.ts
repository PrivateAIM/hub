/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { isValidupError } from 'validup';
import { describe, expect, it } from 'vitest';
import {
    DockenImageAttributesValidator,
} from '../../../../src/app/components/master-image-synchronizer/handlers/execute/validators/image.ts';

describe('DockenImageAttributesValidator commandArguments', () => {
    const validator = new DockenImageAttributesValidator();

    it('turns a bare string into an argument value', async () => {
        const input : Record<string, any> = { command: 'python', commandArguments: ['main.py', { value: '-u', position: 'before' }] };

        await expect(validator.run(input))
            .resolves.toEqual({
                command: 'python',
                commandArguments: [{ value: 'main.py' }, { value: '-u', position: 'before' }],
            });
    });

    it('reports every invalid argument under its index', async () => {
        const input : Record<string, any> = { command: 'python', commandArguments: ['main.py', 'x', { value: 'y' }] };

        await expect(validator.run(input))
            .rejects.toMatchObject({
                issues: [{
                    path: ['commandArguments'],
                    issues: [
                        { path: ['commandArguments', 1, 'value'] },
                        { path: ['commandArguments', 2, 'value'] },
                    ],
                }],
            });
    });

    it('refuses arguments that are no list', async () => {
        const input : Record<string, any> = { command: 'python', commandArguments: 'main.py' };

        await expect(validator.run(input)).rejects.toSatisfy(isValidupError);
    });
});
