/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

// @vitest-environment happy-dom

import { buildAnalysisStageCondition, buildAnalysisStateCondition } from '@privateaim/client-vue';
import { contains, eq, or } from '@rapiq/core';
import { describe, expect, it } from 'vitest';
import { buildAnalysisFilters } from '../../composables/entities/analysis/filters';

const ID = '01a2c154-6670-744d-b959-bf9add0583fc';
const USER_ID = '01a2c155-0f2b-734d-8754-4947c6aba55b';

describe('buildAnalysisFilters', () => {
    it.each([
        [{ q: 'heron' }, or(contains('name', 'heron'), contains('displayName', 'heron'))],
        [{ q: 'heron', in: 'name' }, contains('name', 'heron')],
        [{ q: 'heron', in: 'secret' }, or(contains('name', 'heron'), contains('displayName', 'heron'))],
        [{ status: 'running' }, buildAnalysisStateCondition('progress')],
        [{ status: 'failed' }, buildAnalysisStateCondition('failed')],
        [{ status: 'completed' }, buildAnalysisStateCondition('finished')],
        [{ stage: 'configuration' }, buildAnalysisStageCondition('configuration')],
        [{ stage: 'waiting' }, buildAnalysisStageCondition('waiting')],
        [{ stage: 'build' }, buildAnalysisStageCondition('build')],
        [{ stage: 'distribution' }, buildAnalysisStageCondition('distribution')],
        [{ stage: 'execution' }, buildAnalysisStageCondition('execution')],
        [{ node: ID }, eq('analysisNodes.nodeId', ID)],
        [{ creator: ID }, eq('userId', ID)],
        [{ creator: 'me' }, eq('userId', USER_ID)],
    ])('should map %o to its condition', (values, condition) => {
        expect(buildAnalysisFilters(values, { userId: USER_ID })).toEqual([condition]);
    });

    it.each([
        [{ q: 'heron' }, or(contains('analysis.name', 'heron'), contains('analysis.displayName', 'heron'))],
        [{ q: 'heron', in: 'name' }, contains('analysis.name', 'heron')],
        [{ stage: 'build' }, buildAnalysisStageCondition('build', 'analysis')],
        [{ node: ID }, eq('nodeId', ID)],
        [{ realm: ID }, eq('analysisRealmId', ID)],
    ])('should map %o to its condition on the requests to nodes', (values, condition) => {
        expect(buildAnalysisFilters(values, { target: 'request' })).toEqual([condition]);
    });

    it('should ignore empty and unknown values', () => {
        const values = {
            q: '',
            in: 'name',
            status: 'constructor',
            stage: 'approval',
            node: 'node1',
            creator: 'someone',
            realm: 'master',
        };

        expect(buildAnalysisFilters({}, {})).toEqual([]);
        expect(buildAnalysisFilters(values, { userId: USER_ID })).toEqual([]);
        expect(buildAnalysisFilters(values, { target: 'request' })).toEqual([]);
    });

    it('should ignore a filter the list does not have', () => {
        expect(buildAnalysisFilters({ realm: ID }, {})).toEqual([]);
        expect(buildAnalysisFilters({ status: 'running' }, { target: 'request' })).toEqual([]);
        expect(buildAnalysisFilters({ creator: 'me' }, { userId: USER_ID, target: 'request' })).toEqual([]);
    });

    it('should ignore the own analyses while the user is not known', () => {
        expect(buildAnalysisFilters({ creator: 'me' }, {})).toEqual([]);
    });

    it('should combine the filters', () => {
        expect(buildAnalysisFilters({
            status: 'failed', 
            stage: 'build', 
            node: ID, 
        }, {})).toEqual([
            buildAnalysisStageCondition('build'),
            eq('analysisNodes.nodeId', ID),
            buildAnalysisStateCondition('failed'),
        ]);
    });
});
