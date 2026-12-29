/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { AnalysisStatsGroups, EntityStatsRow } from '@privateaim/core-http-kit';
import { ProcessStatus } from '@privateaim/kit';
import type { ICondition } from '@rapiq/core';
import {
    and,
    eq,
    inArray,
    ne,
    nin,
    or,
} from '@rapiq/core';
import type {
    AnalysisConfigurationSource,
    AnalysisStageKey,
    AnalysisState,
    AnalysisStateSource,
    AnalysisStep,
} from './types';

export const ANALYSIS_STEP_LABEL : Record<AnalysisStep, string> = {
    configuration: 'Configuration',
    build: 'Build',
    approval: 'Approval',
    distribution: 'Distribution',
    execution: 'Execution',
};

/** A step in one of these goes on by itself. */
export const ACTIVE_PROCESS_STATUSES : `${ProcessStatus}`[] = [
    ProcessStatus.STARTING,
    ProcessStatus.STARTED,
    ProcessStatus.EXECUTING,
    ProcessStatus.STOPPING,
];

function buildFieldName(name: keyof AnalysisStateSource, prefix?: string) : string {
    return prefix ? `${prefix}.${name}` : name;
}

/**
 * The first matching rule wins; `buildAnalysisStateCondition` expresses the
 * same rules as a filter, so change both together.
 */
export function resolveAnalysisState(input: Partial<AnalysisStateSource>) : AnalysisState {
    const statuses = [input.buildStatus, input.distributionStatus, input.executionStatus];

    if (statuses.includes(ProcessStatus.FAILED)) {
        return 'failed';
    }

    if (input.executionStatus === ProcessStatus.EXECUTED) {
        return 'finished';
    }

    const isActive = statuses.some((status) => status && ACTIVE_PROCESS_STATUSES.includes(status));

    if (isActive) {
        return 'progress';
    }

    return 'waiting';
}

/**
 * The first matching rule wins; `buildAnalysisStageCondition` expresses the
 * same rules as a filter, so change both together.
 */
export function resolveAnalysisStage(input: Partial<AnalysisStateSource>) : AnalysisStageKey {
    if (!input.configurationLocked) {
        return 'configuration';
    }

    if (input.executionStatus) {
        return 'execution';
    }

    if (input.distributionStatus) {
        return input.distributionStatus === ProcessStatus.EXECUTED ? 'waiting' : 'distribution';
    }

    if (input.buildStatus && input.buildStatus !== ProcessStatus.EXECUTED) {
        return 'build';
    }

    return 'waiting';
}

/** The first thing the configuration lacks, else whether it is locked. */
export function describeAnalysisConfiguration(input: AnalysisConfigurationSource) : string {
    if (input.configurationLocked) {
        return 'locked';
    }

    if (!input.configurationImageValid) {
        return 'image missing';
    }

    if (!input.configurationEntrypointValid) {
        return 'entrypoint missing';
    }

    return input.configurationNodesValid ? 'unlocked' : 'nodes missing';
}

/**
 * How a step that runs goes on. 0 is no progress: the server also writes it
 * while no node has reported any.
 */
export function describeActiveProcess(
    status: `${ProcessStatus}` | null,
    progress: number | null,
) : string {
    if (status === ProcessStatus.STOPPING) {
        return 'stopping';
    }

    if (progress) {
        return `${progress}%`;
    }

    return status === ProcessStatus.STARTING || status === ProcessStatus.STARTED ? 'starting' : 'running';
}

/**
 * The analyses in a state, as a filter. `ne` and `nin` match an unset status
 * too, unless `null` is one of the excluded values.
 *
 * @param prefix relation path to the analysis, e.g. `analysis` for analysis nodes
 */
export function buildAnalysisStateCondition(state: AnalysisState, prefix?: string) : ICondition {
    const build = buildFieldName('buildStatus', prefix);
    const distribution = buildFieldName('distributionStatus', prefix);
    const execution = buildFieldName('executionStatus', prefix);

    const conditions : Record<AnalysisState, ICondition> = {
        failed: or(
            eq(build, ProcessStatus.FAILED),
            eq(distribution, ProcessStatus.FAILED),
            eq(execution, ProcessStatus.FAILED),
        ),
        finished: and(
            eq(execution, ProcessStatus.EXECUTED),
            ne(build, ProcessStatus.FAILED),
            ne(distribution, ProcessStatus.FAILED),
        ),
        progress: and(
            or(
                inArray(build, ACTIVE_PROCESS_STATUSES),
                inArray(distribution, ACTIVE_PROCESS_STATUSES),
                inArray(execution, ACTIVE_PROCESS_STATUSES),
            ),
            ne(build, ProcessStatus.FAILED),
            ne(distribution, ProcessStatus.FAILED),
            nin(execution, [ProcessStatus.FAILED, ProcessStatus.EXECUTED]),
        ),
        waiting: and(
            nin(build, [ProcessStatus.FAILED, ...ACTIVE_PROCESS_STATUSES]),
            nin(distribution, [ProcessStatus.FAILED, ...ACTIVE_PROCESS_STATUSES]),
            nin(execution, [ProcessStatus.FAILED, ProcessStatus.EXECUTED, ...ACTIVE_PROCESS_STATUSES]),
        ),
    };

    return conditions[state];
}

/**
 * The analyses in a stage, as a filter.
 *
 * @param prefix relation path to the analysis, e.g. `analysis` for analysis nodes
 */
export function buildAnalysisStageCondition(stage: AnalysisStageKey, prefix?: string) : ICondition {
    const locked = buildFieldName('configurationLocked', prefix);
    const build = buildFieldName('buildStatus', prefix);
    const distribution = buildFieldName('distributionStatus', prefix);
    const execution = buildFieldName('executionStatus', prefix);

    const conditions : Record<AnalysisStageKey, ICondition> = {
        configuration: eq(locked, false),
        waiting: and(
            eq(locked, true),
            eq(execution, null),
            or(
                eq(distribution, ProcessStatus.EXECUTED),
                and(eq(distribution, null), inArray(build, [null, ProcessStatus.EXECUTED])),
            ),
        ),
        build: and(
            eq(locked, true),
            eq(execution, null),
            eq(distribution, null),
            nin(build, [null, ProcessStatus.EXECUTED]),
        ),
        distribution: and(
            eq(locked, true),
            eq(execution, null),
            nin(distribution, [null, ProcessStatus.EXECUTED]),
        ),
        execution: and(eq(locked, true), ne(execution, null)),
    };

    return conditions[stage];
}

/**
 * Sum the rows of analysis statistics grouped by all fields of the source.
 */
export function countAnalysisStates(
    rows: EntityStatsRow<AnalysisStatsGroups>[],
) : Record<AnalysisState, number> {
    const output : Record<AnalysisState, number> = {
        failed: 0,
        finished: 0,
        progress: 0,
        waiting: 0,
    };

    for (const row of rows) {
        output[resolveAnalysisState(row)] += row.count;
    }

    return output;
}
