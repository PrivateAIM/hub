/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { AnalysisState } from '@privateaim/client-vue';

/** Declared in assets/css/tailwind.css, for both colour modes. */
export const STATE_TOKEN: Record<AnalysisState, string> = {
    finished: '--dashboard-success',
    progress: '--dashboard-active',
    failed: '--dashboard-error',
    waiting: '--dashboard-idle',
};

/** From the baseline of a stacked column to its top. */
export const ANALYSIS_STATES: { key: AnalysisState, label: string }[] = [
    { key: 'finished', label: 'Finished' },
    { key: 'progress', label: 'In progress' },
    { key: 'failed', label: 'Failed' },
    { key: 'waiting', label: 'Waiting' },
];

/** The current value of a css custom property, since a canvas cannot read css. */
export function readThemeToken(name: string) : string {
    return window.getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}
