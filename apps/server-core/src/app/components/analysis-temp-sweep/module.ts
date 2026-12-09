/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { IScheduledComponent } from 'hubwire';
import { defineScheduledComponent } from 'hubwire';
import type { AnalysisTempSweepResult } from '../../../core/services/analysis-temp-sweeper/index.ts';
import type { AnalysisTempSweepComponentContext } from './types.ts';

/**
 * Clears the TEMP buckets of analyses idle past the threshold, on the
 * configured schedule (no pass at start: it is a nightly job).
 *
 * A pass throws (after logging) whenever an analysis failed, so lastSuccessAt
 * is stamped only for a clean pass. An analysis whose TEMP clear storage never
 * confirmed within twice the threshold counts as failed too, so a pass keeps
 * failing until storage confirms it. sweep() logs each analysis itself and no
 * log hooks are handed to the scheduled component, so a failure is logged once.
 */
export function createAnalysisTempSweepComponent(ctx: AnalysisTempSweepComponentContext): IScheduledComponent {
    return defineScheduledComponent({
        schedule: ctx.schedule,
        runOnStart: false,
        run: async ({ scheduledAt }) => {
            let result: AnalysisTempSweepResult;

            try {
                result = await ctx.lock(() => ctx.sweeper.sweep(scheduledAt));
            } catch (e) {
                ctx.logger?.error(`Sweeping the analysis TEMP buckets failed: ${Error.isError(e) ? e.message : String(e)}`);

                throw e;
            }

            const {
                cleared,
                stopped,
                pending,
                failed,
            } = result;

            if (failed.length > 0) {
                ctx.logger?.error(`Swept the analysis TEMP buckets: ${cleared.length} cleared, ${stopped.length} stopped, ${pending.length} pending, ${failed.length} failed.`);

                throw new Error(`${failed.length} analysis TEMP bucket sweeps failed.`);
            }

            ctx.logger?.debug(`Swept the analysis TEMP buckets: ${cleared.length} cleared, ${stopped.length} stopped, ${pending.length} pending.`);
        },
    });
}
