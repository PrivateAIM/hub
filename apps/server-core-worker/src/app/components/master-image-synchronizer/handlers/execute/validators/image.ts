/*
 * Copyright (c) 2025.
 *  Author Peter Placzek (tada5hi)
 *  For the full copyright and license information,
 *  view the LICENSE file that was distributed with this source code.
 */

import { TypedContainer } from '@privateaim/kit';
import { createValidator } from '@validup/zod';
import { arrayOf, compose } from 'validup';
import { z } from 'zod';
import type { MasterImageCommandArgument } from '@privateaim/core-kit';
import { DockenImageAttributeCommandArguments } from './image-command-argument';
import type { DockenImageAttributes } from '../types';

export class DockenImageAttributesValidator extends TypedContainer<DockenImageAttributes> {
    protected initialize() {
        super.initialize();

        this.mount(
            'name',
            { optional: true },
            createValidator(
                z.string()
                    .min(1)
                    .max(128)
                    .or(z.null())
                    .or(z.undefined())
                    .optional(),
            ),
        );

        this.mount(
            'command',
            createValidator(
                z.string()
                    .min(3)
                    .max(256),
            ),
        );

        this.mount('commandArguments', { optional: true }, compose([
            // a bare string is the argument's value
            (ctx) => {
                if (!Array.isArray(ctx.value)) {
                    return ctx.value;
                }

                return ctx.value.map((child: unknown) => {
                    if (typeof child === 'string') {
                        return { value: child } satisfies MasterImageCommandArgument;
                    }

                    return child;
                });
            },
            arrayOf(new DockenImageAttributeCommandArguments()),
        ]));
    }
}
