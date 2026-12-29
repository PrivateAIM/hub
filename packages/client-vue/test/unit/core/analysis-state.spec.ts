/*
 * Copyright (c) 2026.
 *  Author Peter Placzek (tada5hi)
 *  For the full copyright and license information,
 *  view the LICENSE file that was distributed with this source code.
 */

import { ProcessStatus } from '@privateaim/kit';
import { compileFilters } from '@rapiq/adapter-memory';
import { describe, expect, it } from 'vitest';
import type { AnalysisStageKey, AnalysisState, AnalysisStateSource } from '../../../src/core';
import {
    buildAnalysisStageCondition,
    buildAnalysisStateCondition,
    countAnalysisStates,
    resolveAnalysisStage,
    resolveAnalysisState,
} from '../../../src/core';

const STATES : AnalysisState[] = ['failed', 'finished', 'progress', 'waiting'];
const STAGES : AnalysisStageKey[] = ['configuration', 'waiting', 'build', 'distribution', 'execution'];

const statuses = [null, ...Object.values(ProcessStatus)];

const combinations : AnalysisStateSource[] = [true, false].flatMap(
    (configurationLocked) => statuses.flatMap(
        (buildStatus) => statuses.flatMap(
            (distributionStatus) => statuses.map((executionStatus) => ({
                configurationLocked,
                buildStatus,
                distributionStatus,
                executionStatus,
            })),
        ),
    ),
);

describe('core/analysis-state', () => {
    it('should cover every status combination', () => {
        expect(combinations).toHaveLength(2 * 8 * 8 * 8);
    });

    it.each([
        { prefix: undefined, wrap: (row: AnalysisStateSource) => row },
        { prefix: 'analysis', wrap: (row: AnalysisStateSource) => ({ analysis: row }) },
    ])('should match exactly the condition of the resolved state and stage (prefix: $prefix)', ({ prefix, wrap }) => {
        const states = STATES.map((key) => ({ key, matches: compileFilters(buildAnalysisStateCondition(key, prefix)) }));
        const stages = STAGES.map((key) => ({ key, matches: compileFilters(buildAnalysisStageCondition(key, prefix)) }));

        for (const row of combinations) {
            const record = wrap(row);

            expect(
                states.filter((el) => el.matches(record)).map((el) => el.key),
                JSON.stringify(row),
            ).toEqual([resolveAnalysisState(row)]);

            expect(
                stages.filter((el) => el.matches(record)).map((el) => el.key),
                JSON.stringify(row),
            ).toEqual([resolveAnalysisStage(row)]);
        }
    });

    it('should resolve the state by the first matching rule', () => {
        expect(resolveAnalysisState({ buildStatus: 'failed', executionStatus: 'executed' })).toBe('failed');
        expect(resolveAnalysisState({ distributionStatus: 'failed', executionStatus: 'executing' })).toBe('failed');
        expect(resolveAnalysisState({ executionStatus: 'failed' })).toBe('failed');
        expect(resolveAnalysisState({ buildStatus: 'starting', executionStatus: 'executed' })).toBe('finished');

        for (const status of ['starting', 'started', 'executing', 'stopping'] as const) {
            expect(resolveAnalysisState({ buildStatus: status })).toBe('progress');
            expect(resolveAnalysisState({ distributionStatus: status })).toBe('progress');
            expect(resolveAnalysisState({ executionStatus: status })).toBe('progress');
        }

        expect(resolveAnalysisState({})).toBe('waiting');
        expect(resolveAnalysisState({ buildStatus: 'executed' })).toBe('waiting');
        expect(resolveAnalysisState({ buildStatus: 'executed', distributionStatus: 'executed' })).toBe('waiting');
        expect(resolveAnalysisState({ executionStatus: 'stopped' })).toBe('waiting');
    });

    it('should resolve the stage by the first matching rule', () => {
        const locked = { configurationLocked: true };

        expect(resolveAnalysisStage({})).toBe('configuration');
        expect(resolveAnalysisStage({ configurationLocked: false, buildStatus: 'failed' })).toBe('configuration');
        expect(resolveAnalysisStage(locked)).toBe('waiting');
        expect(resolveAnalysisStage({ ...locked, buildStatus: 'failed' })).toBe('build');
        expect(resolveAnalysisStage({ ...locked, buildStatus: 'executed' })).toBe('waiting');
        expect(resolveAnalysisStage({
            ...locked, 
            buildStatus: 'executed', 
            distributionStatus: 'started', 
        })).toBe('distribution');
        expect(resolveAnalysisStage({
            ...locked, 
            buildStatus: 'executed', 
            distributionStatus: 'executed', 
        })).toBe('waiting');
        expect(resolveAnalysisStage({
            ...locked, 
            distributionStatus: 'executed', 
            executionStatus: 'executed', 
        })).toBe('execution');
    });

    it.each<[AnalysisStageKey, Partial<AnalysisStateSource>]>([
        ['execution', { executionStatus: 'failed' }],
        ['distribution', { distributionStatus: 'failed' }],
        ['distribution', { distributionStatus: 'stopped' }],
        ['build', { buildStatus: 'started' }],
        ['distribution', { buildStatus: 'started', distributionStatus: 'started' }],
        ['execution', { distributionStatus: 'started', executionStatus: 'started' }],
    ])('should resolve the stage "%s" of a locked analysis with %o', (stage, input) => {
        expect(resolveAnalysisStage({ configurationLocked: true, ...input })).toBe(stage);
    });

    it.each<[AnalysisState, Partial<AnalysisStateSource>]>([
        ['waiting', { buildStatus: 'stopped' }],
        ['waiting', { distributionStatus: 'stopped' }],
    ])('should resolve the state "%s" of a locked analysis with %o', (state, input) => {
        expect(resolveAnalysisState({ configurationLocked: true, ...input })).toBe(state);
    });

    it('should sum statistics rows by state', () => {
        expect(countAnalysisStates([])).toEqual({
            failed: 0, 
            finished: 0, 
            progress: 0, 
            waiting: 0,
        });

        expect(countAnalysisStates([
            { buildStatus: 'failed', count: 2 },
            { executionStatus: 'failed', count: 3 },
            { executionStatus: 'executed', count: 4 },
            { executionStatus: 'executing', count: 1 },
            { configurationLocked: false, count: 7 },
        ])).toEqual({
            failed: 5, 
            finished: 4, 
            progress: 1, 
            waiting: 7,
        });
    });
});
