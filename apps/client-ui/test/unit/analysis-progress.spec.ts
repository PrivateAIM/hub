/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

// @vitest-environment happy-dom

import { AnalysisNodeApprovalStatus } from '@privateaim/core-kit';
import { ProcessStatus } from '@privateaim/kit';
import { describe, expect, it } from 'vitest';
import { describeAnalysisProgress, describeRequestExecution } from '../../components/project/helpers';
import type { AnalysisProgressSource, RequestExecutionSource } from '../../components/project/types';

const base: AnalysisProgressSource = {
    configurationLocked: true,
    buildStatus: ProcessStatus.EXECUTED,
    distributionStatus: ProcessStatus.EXECUTED,
    executionStatus: null,
    nodes: 4,
    nodesApproved: 4,
};

describe('describeAnalysisProgress', () => {
    it.each<[string, string, Partial<AnalysisProgressSource>]>([
        ['Execution failed', 'error', { executionStatus: ProcessStatus.FAILED }],
        ['Distribution failed', 'error', { distributionStatus: ProcessStatus.FAILED }],
        ['Build failed', 'error', { buildStatus: ProcessStatus.FAILED, distributionStatus: null }],
        ['Execution completed', 'success', { executionStatus: ProcessStatus.EXECUTED }],
        ['Running on 4 nodes', 'info', { executionStatus: ProcessStatus.EXECUTING }],
        ['Running on 1 node', 'info', { executionStatus: ProcessStatus.STARTED, nodes: 1 }],
        ['Stopping', 'info', { executionStatus: ProcessStatus.STOPPING }],
        ['Distributing to 4 nodes', 'info', { distributionStatus: ProcessStatus.STARTED }],
        ['Building', 'info', { buildStatus: ProcessStatus.STARTING, distributionStatus: null }],
        ['Stopped', 'neutral', { executionStatus: ProcessStatus.STOPPED }],
        ['In configuration', 'neutral', {
            configurationLocked: false, 
            buildStatus: null, 
            distributionStatus: null, 
        }],
        ['Waiting for approval, 1 of 4', 'neutral', {
            buildStatus: null, 
            distributionStatus: null, 
            nodesApproved: 1, 
        }],
        ['Ready to build', 'neutral', { buildStatus: null, distributionStatus: null }],
        ['Ready to distribute', 'neutral', { distributionStatus: null }],
        ['Ready to run', 'neutral', {}],
    ])('should read "%s"', (label, tone, input) => {
        expect(describeAnalysisProgress({ ...base, ...input })).toEqual({ label, tone });
    });
});

describe('describeRequestExecution', () => {
    const { APPROVED, REJECTED } = AnalysisNodeApprovalStatus;

    it.each<[string, string, Partial<RequestExecutionSource>]>([
        ['Waiting for approval', 'neutral', { approvalStatus: null }],
        ['Waiting for the image', 'neutral', { approvalStatus: null, analysis: { buildStatus: null } }],
        ['Waiting for approval', 'neutral', { approvalStatus: null, analysis: { buildStatus: ProcessStatus.EXECUTED } }],
        ['–', 'neutral', { approvalStatus: REJECTED }],
        ['Not started', 'neutral', {}],
        ['Running · 40%', 'info', { executionStatus: ProcessStatus.EXECUTING, executionProgress: 40 }],
        ['Running', 'info', { executionStatus: ProcessStatus.STARTED }],
        ['Stopping', 'info', { executionStatus: ProcessStatus.STOPPING }],
        ['Stopped', 'neutral', { executionStatus: ProcessStatus.STOPPED }],
        ['Failed', 'error', { executionStatus: ProcessStatus.FAILED }],
        ['Completed', 'success', { executionStatus: ProcessStatus.EXECUTED }],
    ])('should read "%s"', (label, tone, input) => {
        expect(describeRequestExecution({
            approvalStatus: APPROVED,
            executionStatus: null,
            executionProgress: null,
            ...input,
        })).toEqual({ label, tone });
    });
});
