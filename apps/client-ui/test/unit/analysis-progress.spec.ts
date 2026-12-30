/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

// @vitest-environment happy-dom

import { ANALYSIS_STEP_LABEL, resolveAnalysisStage } from '@privateaim/client-vue';
import { AnalysisNodeApprovalStatus } from '@privateaim/core-kit';
import { ProcessStatus } from '@privateaim/kit';
import { describe, expect, it } from 'vitest';
import { describeAnalysisProgress, describeRequestExecution } from '../../components/entities/project/helpers';
import type { AnalysisProgressSource, RequestExecutionSource } from '../../components/entities/project/types';

const locked: AnalysisProgressSource = {
    configurationLocked: true,
    configurationImageValid: true,
    configurationEntrypointValid: true,
    configurationNodesValid: true,
    buildStatus: null,
    buildProgress: null,
    distributionStatus: null,
    distributionProgress: null,
    executionStatus: null,
    executionProgress: null,
    nodes: 5,
    nodesApproved: 0,
};

const built: AnalysisProgressSource = {
    ...locked, 
    buildStatus: ProcessStatus.EXECUTED, 
    buildProgress: 100, 
};

const approved: AnalysisProgressSource = { ...built, nodesApproved: 5 };

const distributed: AnalysisProgressSource = {
    ...approved,
    distributionStatus: ProcessStatus.EXECUTED,
    distributionProgress: 100,
};

const unlocked: AnalysisProgressSource = { ...locked, configurationLocked: false };

const {
    EXECUTED,
    EXECUTING,
    FAILED,
    STARTED,
    STARTING,
    STOPPED,
    STOPPING,
} = ProcessStatus;

describe('describeAnalysisProgress', () => {
    it.each<[string, string, AnalysisProgressSource]>([
        ['Build: failed', 'error', { ...locked, buildStatus: FAILED }],
        ['Distribution: failed', 'error', { ...approved, distributionStatus: FAILED }],
        ['Execution: failed', 'error', { ...distributed, executionStatus: FAILED }],
        // the latest of them
        ['Execution: failed', 'error', {
            ...distributed, 
            distributionStatus: FAILED, 
            executionStatus: FAILED, 
        }],

        ['Execution: completed', 'success', { ...distributed, executionStatus: EXECUTED }],

        ['Build: 20%', 'info', {
            ...locked, 
            buildStatus: STARTED, 
            buildProgress: 20, 
        }],
        ['Build: running', 'info', { ...locked, buildStatus: EXECUTING }],
        ['Build: starting', 'info', { ...locked, buildStatus: STARTING }],
        ['Build: starting', 'info', {
            ...locked, 
            buildStatus: STARTED, 
            buildProgress: 0, 
        }],
        ['Build: stopping', 'info', {
            ...locked, 
            buildStatus: STOPPING, 
            buildProgress: 20, 
        }],
        ['Distribution: 60%', 'info', {
            ...approved, 
            distributionStatus: EXECUTING, 
            distributionProgress: 60, 
        }],
        ['Distribution: running', 'info', { ...approved, distributionStatus: EXECUTING }],
        ['Distribution: starting', 'info', { ...approved, distributionStatus: STARTING }],
        ['Distribution: stopping', 'info', { ...approved, distributionStatus: STOPPING }],
        ['Execution: 45%', 'info', {
            ...distributed, 
            executionStatus: EXECUTING, 
            executionProgress: 45, 
        }],
        ['Execution: running', 'info', { ...distributed, executionStatus: EXECUTING }],
        // the server writes 0 when no node reports its progress
        ['Execution: running', 'info', {
            ...distributed,
            executionStatus: EXECUTING,
            executionProgress: 0,
        }],
        ['Execution: starting', 'info', { ...distributed, executionStatus: STARTED }],
        ['Execution: stopping', 'info', {
            ...distributed, 
            executionStatus: STOPPING, 
            executionProgress: 45, 
        }],
        // the step that runs, not one that was stopped
        ['Distribution: 60%', 'info', {
            ...approved,
            distributionStatus: EXECUTING,
            distributionProgress: 60,
            executionStatus: STOPPED,
        }],

        ['Configuration: image missing', 'warning', {
            ...unlocked,
            configurationImageValid: false,
            configurationEntrypointValid: false,
            configurationNodesValid: false,
        }],
        ['Configuration: entrypoint missing', 'warning', {
            ...unlocked,
            configurationEntrypointValid: false,
            configurationNodesValid: false,
        }],
        ['Configuration: nodes missing', 'warning', { ...unlocked, configurationNodesValid: false }],
        ['Configuration: unlocked', 'warning', unlocked],
        // nodes approve the built image
        ['Build: ready', 'neutral', locked],
        ['Build: stopped', 'neutral', { ...locked, buildStatus: STOPPED }],
        ['Approval: 2 of 5', 'warning', { ...built, nodesApproved: 2 }],
        ['Approval: no nodes', 'neutral', {
            ...built,
            nodes: 0,
            nodesApproved: 0,
        }],
        // a node withdrew its approval: the execution does not need it any more
        ['Execution: ready', 'neutral', { ...distributed, nodesApproved: 4 }],
        ['Execution: stopped', 'neutral', {
            ...distributed,
            nodesApproved: 4,
            executionStatus: STOPPED,
        }],
        // but another distribution does
        ['Approval: 4 of 5', 'warning', {
            ...approved,
            nodesApproved: 4,
            distributionStatus: STOPPED,
        }],
        ['Distribution: ready', 'neutral', approved],
        ['Distribution: stopped', 'neutral', { ...approved, distributionStatus: STOPPED }],
        ['Execution: ready', 'neutral', distributed],
        ['Execution: stopped', 'neutral', { ...distributed, executionStatus: STOPPED }],
    ])('should read "%s"', (label, tone, input) => {
        const output = describeAnalysisProgress(input);

        expect(`${ANALYSIS_STEP_LABEL[output.step]}: ${output.status}`).toBe(label);
        expect(output.tone).toBe(tone);
    });
});

describe('the shown step and the stage filter', () => {
    it.each<[string, string, AnalysisProgressSource]>([
        ['configuration', 'configuration', unlocked],
        // a step that runs, has failed or was stopped is the stage
        ['build', 'build', { ...locked, buildStatus: STARTED }],
        ['build', 'build', { ...locked, buildStatus: FAILED }],
        ['distribution', 'distribution', { ...approved, distributionStatus: STOPPED }],
        ['execution', 'execution', { ...distributed, executionStatus: EXECUTED }],
        // a step that could start next is not
        ['build', 'waiting', locked],
        ['approval', 'waiting', built],
        ['distribution', 'waiting', approved],
        ['execution', 'waiting', distributed],
        // stopped, and refused again without every approval
        ['approval', 'distribution', { ...built, distributionStatus: STOPPED }],
    ])('should show the step %s for the stage %s', (step, stage, input) => {
        expect(describeAnalysisProgress(input).step).toBe(step);
        expect(resolveAnalysisStage(input)).toBe(stage);
    });
});

describe('describeRequestExecution', () => {
    const { APPROVED, REJECTED } = AnalysisNodeApprovalStatus;

    it.each<[string, string, Partial<RequestExecutionSource>]>([
        ['Approval: rejected', 'neutral', { approvalStatus: REJECTED }],
        ['Approval: pending', 'warning', { approvalStatus: null }],
        ['Approval: pending', 'warning', { approvalStatus: null, analysis: { buildStatus: EXECUTED } }],
        ['Build: not finished', 'neutral', { approvalStatus: null, analysis: { buildStatus: null } }],
        ['Execution: not started', 'neutral', {}],
        ['Execution: 45%', 'info', { executionStatus: EXECUTING, executionProgress: 45 }],
        ['Execution: running', 'info', { executionStatus: EXECUTING, executionProgress: 0 }],
        ['Execution: starting', 'info', { executionStatus: STARTING }],
        ['Execution: starting', 'info', { executionStatus: STARTED }],
        ['Execution: stopping', 'info', { executionStatus: STOPPING }],
        ['Execution: stopped', 'neutral', { executionStatus: STOPPED }],
        ['Execution: failed', 'error', { executionStatus: FAILED }],
        ['Execution: completed', 'success', { executionStatus: EXECUTED }],
        // a decision taken back does not stop the execution
        ['Execution: 45%', 'info', {
            approvalStatus: null,
            executionStatus: EXECUTING,
            executionProgress: 45,
        }],
        ['Execution: failed', 'error', { approvalStatus: REJECTED, executionStatus: FAILED }],
        ['Execution: completed', 'success', { approvalStatus: REJECTED, executionStatus: EXECUTED }],
        ['Execution: stopped', 'neutral', { approvalStatus: null, executionStatus: STOPPED }],
    ])('should read "%s"', (label, tone, input) => {
        const output = describeRequestExecution({
            approvalStatus: APPROVED,
            executionStatus: null,
            executionProgress: null,
            ...input,
        });

        expect(`${ANALYSIS_STEP_LABEL[output.step]}: ${output.status}`).toBe(label);
        expect(output.tone).toBe(tone);
    });
});
