/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { createValidator } from '@validup/zod';
import { arrayOf, compose } from 'validup';
import { z } from 'zod';
import { TypedContainer } from '@privateaim/kit';
import { NODE_COMPONENTS_REPORT_MAX, NodeComponentIssueCode } from './constants.ts';
import type { NodeComponentsReport } from './types.ts';
import { NodeComponentReportValidator } from './validator.ts';

export class NodeComponentsReportValidator extends TypedContainer<NodeComponentsReport> {
    protected override initialize() {
        super.initialize();

        this.mount('version', { optional: true }, createValidator(z.string().min(1).max(64)));

        this.mount('components', compose([
            createValidator(
                z.array(z.object({ name: z.unknown() }).loose())
                    .min(1)
                    .max(NODE_COMPONENTS_REPORT_MAX)
                    .superRefine((list, ctx) => {
                        const names = list.map((c) => c.name);
                        const duplicates = [...new Set(names.filter((name, index) => names.indexOf(name) !== index))];

                        if (duplicates.length > 0) {
                            ctx.addIssue({
                                code: 'custom',
                                message: 'component names must be unique',
                                params: { code: NodeComponentIssueCode.NAME_DUPLICATE, data: { names: duplicates } },
                            });
                        }
                    }),
            ),
            arrayOf(new NodeComponentReportValidator()),
        ]));
    }
}
