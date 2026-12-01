/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { NodeComponent, NodeComponentReport } from '@privateaim/core-kit';
import { BadRequestError } from '@privateaim/errors';

export function mergeNodeComponent(
    stored: NodeComponent | undefined,
    report: NodeComponentReport,
    reportedAt: string,
): Partial<NodeComponent> {
    const checksTotal = report.checksTotal ?? stored?.checksTotal ?? null;
    const checksSuccessful = report.checksSuccessful ?? stored?.checksSuccessful ?? null;

    // The validator compares the pair within one report only; a partial
    // report merged with stored counts can still invert it.
    if (checksTotal !== null && checksSuccessful !== null && checksSuccessful > checksTotal) {
        throw new BadRequestError(`checksSuccessful must not exceed checksTotal (component ${report.name}).`);
    }

    return {
        status: report.status,
        version: report.version ?? stored?.version ?? null,
        message: report.message ?? null,
        uptime: report.uptime ?? stored?.uptime ?? null,
        latency: report.latency ?? stored?.latency ?? null,
        checksTotal,
        checksSuccessful,
        reportedAt,
    };
}
