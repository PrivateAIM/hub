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

        this.mount('publicURL', { optional: true }, createValidator(zod.url()));

        this.mount('authupURL', { optional: true }, createValidator(zod.url()));
        this.mount('telemetryURL', { optional: true }, createValidator(zod.url()));
        this.mount('harborURL', { optional: true }, createValidator(zod.url()));

        this.mount('trustProxy', { optional: true }, createValidator(zod.union([
            zod.boolean(),
            zod.number().int().nonnegative(),
            zod.array(zod.string().min(1)),
        ])));
        this.mount('shutdownDelay', { optional: true }, createValidator(zod.number().int().nonnegative().max(3600)));

        this.mount('redisConnectionString', { optional: true }, createValidator(zod.string().min(1)));
        this.mount('rabbitMqConnectionString', { optional: true }, createValidator(zod.string().min(1)));

        this.mount('masterImagesOwner', { optional: true }, createValidator(zod.string().min(1)));
        this.mount('masterImagesRepository', { optional: true }, createValidator(zod.string().min(1)));
        this.mount('masterImagesBranch', { optional: true }, createValidator(zod.string().min(1)));

        this.mount('skipProjectApproval', { optional: true }, createValidator(zod.boolean()));
        this.mount('skipAnalysisApproval', { optional: true }, createValidator(zod.boolean()));

        this.mount('analysisTempSweepDays', { optional: true }, createValidator(zod.number().int().nonnegative().max(3650)));
        this.mount('analysisTempSweepSchedule', { optional: true }, createValidator(zod.string().min(1)));
    }
}
