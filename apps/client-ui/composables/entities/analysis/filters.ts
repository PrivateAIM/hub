/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { isUUID } from '@authup/kit';
import type { AnalysisStageKey, AnalysisState } from '@privateaim/client-vue';
import { buildAnalysisStageCondition, buildAnalysisStateCondition } from '@privateaim/client-vue';
import type { ICondition } from '@rapiq/core';
import { eq } from '@rapiq/core';
import { buildSearchCondition } from '../../../utils';
import type { AnalysisFilterContext, AnalysisFilterValues } from './types';

/** The creator filter's value for the signed-in user. */
export const ANALYSIS_CREATOR_ME = 'me';

/** Named and ordered as the boxes above the list, which set the same filter. */
export const ANALYSIS_STATUS_OPTIONS: {
    value: string, 
    label: string, 
    state: AnalysisState 
}[] = [
    {
        value: 'running',
        label: 'Running',
        state: 'progress',
    },
    {
        value: 'completed',
        label: 'Finished',
        state: 'finished',
    },
    {
        value: 'failed',
        label: 'Failed',
        state: 'failed',
    },
];

export const ANALYSIS_STAGE_OPTIONS: { value: AnalysisStageKey, label: string }[] = [
    { value: 'configuration', label: 'Configuration' },
    { value: 'build', label: 'Build' },
    // between two steps, where the lists already name the next one
    { value: 'waiting', label: 'Not running' },
    { value: 'distribution', label: 'Distribution' },
    { value: 'execution', label: 'Execution' },
];

const SEARCH_FIELDS = ['name', 'displayName'];

/**
 * The conditions of the filter panel of an analyses table, from the values in
 * the URL. A value the panel does not offer is ignored; an id has to be a
 * UUID, since the server refuses any other text.
 */
export function buildAnalysisFilters(
    values: AnalysisFilterValues,
    context: AnalysisFilterContext,
) : ICondition[] {
    const isRequest = context.target === 'request';
    const prefix = isRequest ? 'analysis' : undefined;
    const buildFieldName = (name: string) => (prefix ? `${prefix}.${name}` : name);

    const conditions: (ICondition | undefined)[] = [
        buildSearchCondition(
            values.q ?? '',
            buildFieldName(values.in ?? ''),
            SEARCH_FIELDS.map((name) => buildFieldName(name)),
        ),
    ];

    const stage = ANALYSIS_STAGE_OPTIONS.find((option) => option.value === values.stage);

    if (stage) {
        conditions.push(buildAnalysisStageCondition(stage.value, prefix));
    }

    if (values.node && isUUID(values.node)) {
        conditions.push(eq(isRequest ? 'nodeId' : 'analysisNodes.nodeId', values.node));
    }

    if (isRequest) {
        if (values.realm && isUUID(values.realm)) {
            conditions.push(eq('analysisRealmId', values.realm));
        }
    } else {
        const status = ANALYSIS_STATUS_OPTIONS.find((option) => option.value === values.status);

        if (status) {
            conditions.push(buildAnalysisStateCondition(status.state));
        }

        const userId = values.creator === ANALYSIS_CREATOR_ME ? context.userId : values.creator;

        if (userId && isUUID(userId)) {
            conditions.push(eq('userId', userId));
        }
    }

    return conditions.filter((condition) => !!condition);
}
