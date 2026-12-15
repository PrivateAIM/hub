/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { z } from 'zod';
import { createValidator } from '@validup/zod';
import { arrayOf, compose } from 'validup';
import { TypedContainer } from '@privateaim/kit';
import type { CTSMessagingMessage } from '../types';
import { CTSMessagingPartyValidator } from './to';

export class CTSMessagingMessageValidator extends TypedContainer<CTSMessagingMessage> {
    protected initialize() {
        super.initialize();

        this.mount(
            'data',
            createValidator(
                z.looseObject({})
                    .or(z.string())
                    .or(z.null())
                    .or(z.undefined())
                    .optional(),
            ),
        );

        this.mount(
            'metadata',
            createValidator(
                z.looseObject({})
                    .or(z.null())
                    .or(z.undefined())
                    .optional(),
            ),
        );

        this.mount('to', compose([
            createValidator(z.array(z.looseObject({}))),
            arrayOf(new CTSMessagingPartyValidator()),
        ]));
    }
}
