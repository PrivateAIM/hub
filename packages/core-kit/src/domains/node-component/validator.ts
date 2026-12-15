/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { createValidator } from '@validup/zod';
import { z } from 'zod';
import { TypedContainer } from '@privateaim/kit';
import {
    NODE_COMPONENT_INTEGER_MAX,
    NodeComponentIssueCode,
    NodeComponentName,
    NodeComponentStatus,
} from './constants.ts';
import type { NodeComponentReport } from './types.ts';

const count = () => z.number().int().min(0).max(NODE_COMPONENT_INTEGER_MAX).nullish();

export class NodeComponentReportValidator extends TypedContainer<NodeComponentReport> {
    protected override initialize() {
        super.initialize();

        this.mount('name', createValidator(z.enum(NodeComponentName)));
        this.mount('status', createValidator(z.enum(NodeComponentStatus)));
        this.mount('version', { optional: true }, createValidator(z.string().min(1).max(64).nullish()));
        this.mount('message', { optional: true }, createValidator(z.string().max(1024).nullish()));
        this.mount('latency', { optional: true }, createValidator(z.number().min(0).nullish()));
        this.mount('uptime', { optional: true }, createValidator(count()));
        this.mount('checksTotal', { optional: true }, createValidator(count()));
        this.mount('checksSuccessful', { optional: true }, createValidator((ctx) => count().superRefine((value, zodCtx) => {
            const { checksTotal } = ctx.data;

            if (value != null && checksTotal != null && value > checksTotal) {
                zodCtx.addIssue({
                    code: 'custom',
                    message: 'checksSuccessful must not exceed checksTotal',
                    params: { code: NodeComponentIssueCode.CHECKS_SUCCESSFUL_EXCEEDED, data: { checksTotal } },
                });
            }
        })));
    }
}
