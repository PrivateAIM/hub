/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { EnvironmentName } from '@privateaim/server-kit';
import { createValidator } from '@validup/zod';
import { TypedContainer } from '@privateaim/kit';
import zod from 'zod';
import type { Config } from './types.ts';

export class ConfigValidator extends TypedContainer<Config> {
    protected initialize() {
        super.initialize();

        this.mount('env', { optional: true }, createValidator(
            zod.enum([EnvironmentName.TEST, EnvironmentName.DEVELOPMENT, EnvironmentName.PRODUCTION]),
        ));
        this.mount('port', { optional: true }, createValidator(zod.number().int().nonnegative().max(65535)));

        this.mount('realm', { optional: true }, createValidator(zod.string().min(1)));
        this.mount('clientId', { optional: true }, createValidator(zod.string().min(1)));
        this.mount('clientSecret', { optional: true }, createValidator(zod.string().min(1)));

        this.mount('rabbitMqConnectionString', { optional: true }, createValidator(zod.string().min(1)));

        this.mount('coreURL', createValidator(zod.url()));
        this.mount('authupURL', createValidator(zod.url()));
        this.mount('storageURL', createValidator(zod.url()));

        // docken caps a timeout at 2 ** 31 - 1 ms (~24.8 days); a week stays well below it.
        this.mount('dockerOperationTimeout', { optional: true }, createValidator(zod.number().int().positive().max(7 * 24 * 3600)));
        this.mount('dockerDaemonWaitTimeout', { optional: true }, createValidator(zod.number().int().positive().max(3600)));
    }
}
