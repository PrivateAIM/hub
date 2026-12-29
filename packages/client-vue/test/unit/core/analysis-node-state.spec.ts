/*
 * Copyright (c) 2026.
 *  Author Peter Placzek (tada5hi)
 *  For the full copyright and license information,
 *  view the LICENSE file that was distributed with this source code.
 */

import { AnalysisNodeApprovalStatus } from '@privateaim/core-kit';
import { ProcessStatus } from '@privateaim/kit';
import { describe, expect, it } from 'vitest';
import {
    ANALYSIS_NODE_LANE_BUDGET,
    buildAnalysisNodeApprovalDistribution,
    buildAnalysisNodeExecutionDistribution,
    isAnalysisNodeApprovalCommandDisabled,
    isAnalysisNodeException,
    partitionAnalysisNodeLanes,
    resolveAnalysisNodeApprovalState,
    resolveAnalysisNodeExecutionState,
} from '../../../src/core';
import { createTestAnalysisNode } from '../../utils/factories';

const approved = () => createTestAnalysisNode({
    approvalStatus: AnalysisNodeApprovalStatus.APPROVED,
    executionStatus: ProcessStatus.EXECUTED,
});

describe('core/analysis-node-state', () => {
    it('should map execution status onto lane states', () => {
        expect(resolveAnalysisNodeExecutionState({ executionStatus: ProcessStatus.EXECUTED })).toBe('done');
        expect(resolveAnalysisNodeExecutionState({ executionStatus: ProcessStatus.FAILED })).toBe('failed');
        expect(resolveAnalysisNodeExecutionState({ executionStatus: ProcessStatus.STARTING })).toBe('running');
        expect(resolveAnalysisNodeExecutionState({ executionStatus: ProcessStatus.EXECUTING })).toBe('running');
        expect(resolveAnalysisNodeExecutionState({ executionStatus: ProcessStatus.STOPPING })).toBe('running');
        expect(resolveAnalysisNodeExecutionState({ executionStatus: ProcessStatus.STOPPED })).toBe('stopped');
        expect(resolveAnalysisNodeExecutionState({ executionStatus: null })).toBe('waiting');
    });

    it('should map approval status onto lane states', () => {
        expect(resolveAnalysisNodeApprovalState({ approvalStatus: AnalysisNodeApprovalStatus.APPROVED })).toBe('approved');
        expect(resolveAnalysisNodeApprovalState({ approvalStatus: AnalysisNodeApprovalStatus.REJECTED })).toBe('rejected');
        expect(resolveAnalysisNodeApprovalState({ approvalStatus: null })).toBe('pending');
    });

    it('should treat unsettled approval and failed or stopped execution as exceptions', () => {
        expect(isAnalysisNodeException({ approvalStatus: null, executionStatus: null })).toBeTruthy();
        expect(isAnalysisNodeException({
            approvalStatus: AnalysisNodeApprovalStatus.REJECTED,
            executionStatus: null,
        })).toBeTruthy();
        expect(isAnalysisNodeException({
            approvalStatus: AnalysisNodeApprovalStatus.APPROVED,
            executionStatus: ProcessStatus.FAILED,
        })).toBeTruthy();
        expect(isAnalysisNodeException({
            approvalStatus: AnalysisNodeApprovalStatus.APPROVED,
            executionStatus: ProcessStatus.STOPPED,
        })).toBeTruthy();
        expect(isAnalysisNodeException({
            approvalStatus: AnalysisNodeApprovalStatus.APPROVED,
            executionStatus: ProcessStatus.STARTED,
        })).toBeFalsy();
    });

    it('should render every lane while the fleet fits the budget', () => {
        const nodes = Array.from({ length: ANALYSIS_NODE_LANE_BUDGET }, approved);

        const partition = partitionAnalysisNodeLanes(nodes);

        expect(partition.summarized).toBeFalsy();
        expect(partition.lanes).toHaveLength(nodes.length);
        expect(partition.hidden).toHaveLength(0);
    });

    it('should lead with exceptions once the fleet exceeds the budget', () => {
        const rejected = createTestAnalysisNode({ approvalStatus: AnalysisNodeApprovalStatus.REJECTED });
        const failed = createTestAnalysisNode({
            approvalStatus: AnalysisNodeApprovalStatus.APPROVED,
            executionStatus: ProcessStatus.FAILED,
        });
        const healthy = Array.from({ length: ANALYSIS_NODE_LANE_BUDGET }, approved);

        const partition = partitionAnalysisNodeLanes([...healthy, rejected, failed]);

        expect(partition.summarized).toBeTruthy();
        expect(partition.lanes).toEqual([rejected, failed]);
        expect(partition.hidden).toHaveLength(healthy.length);
    });

    it('should keep the lane budget even when every node is an exception', () => {
        // fresh distribution: every approval pending — without the cap the
        // summarized branch rendered ALL lanes plus a "0 more" expander
        const nodes = Array.from(
            { length: ANALYSIS_NODE_LANE_BUDGET + 2 },
            () => createTestAnalysisNode({ approvalStatus: null }),
        );

        const partition = partitionAnalysisNodeLanes(nodes);

        expect(partition.summarized).toBeTruthy();
        expect(partition.lanes).toHaveLength(ANALYSIS_NODE_LANE_BUDGET);
        expect(partition.hidden).toHaveLength(2);
    });

    it('should count state distributions in stable order and drop empty states', () => {
        const nodes = [
            createTestAnalysisNode({
                approvalStatus: AnalysisNodeApprovalStatus.APPROVED,
                executionStatus: ProcessStatus.EXECUTED,
            }),
            createTestAnalysisNode({
                approvalStatus: AnalysisNodeApprovalStatus.APPROVED,
                executionStatus: ProcessStatus.STARTED,
            }),
            createTestAnalysisNode({ approvalStatus: null, executionStatus: null }),
            createTestAnalysisNode({
                approvalStatus: AnalysisNodeApprovalStatus.APPROVED,
                executionStatus: ProcessStatus.STOPPED,
            }),
            createTestAnalysisNode({
                approvalStatus: AnalysisNodeApprovalStatus.APPROVED,
                executionStatus: ProcessStatus.FAILED,
            }),
        ];

        expect(buildAnalysisNodeApprovalDistribution(nodes)).toEqual([
            { key: 'approved', count: 4 },
            { key: 'pending', count: 1 },
        ]);
        expect(buildAnalysisNodeExecutionDistribution(nodes)).toEqual([
            { key: 'done', count: 1 },
            { key: 'running', count: 1 },
            { key: 'waiting', count: 1 },
            { key: 'stopped', count: 1 },
            { key: 'failed', count: 1 },
        ]);
    });

    describe('isAnalysisNodeApprovalCommandDisabled', () => {
        // A node approves the built image: the server answers an approval
        // before the build finished with 400, so the button mirrors it.
        it('should disable approve until the image is built', () => {
            expect(isAnalysisNodeApprovalCommandDisabled({
                command: 'approve',
                approvalStatus: null,
                analysisBuildStatus: null,
            })).toBe(true);
            expect(isAnalysisNodeApprovalCommandDisabled({
                command: 'approve',
                approvalStatus: null,
                analysisBuildStatus: ProcessStatus.STARTED,
            })).toBe(true);
            expect(isAnalysisNodeApprovalCommandDisabled({
                command: 'approve',
                approvalStatus: null,
                analysisBuildStatus: ProcessStatus.EXECUTED,
            })).toBe(false);
        });

        it('should not gate approve when the build status is unknown', () => {
            expect(isAnalysisNodeApprovalCommandDisabled({ command: 'approve', approvalStatus: null })).toBe(false);
        });

        it('should allow a rejection while there is no decision, built or not', () => {
            expect(isAnalysisNodeApprovalCommandDisabled({ command: 'reject', approvalStatus: null })).toBe(false);
            expect(isAnalysisNodeApprovalCommandDisabled({
                command: 'reject',
                approvalStatus: null,
                analysisBuildStatus: ProcessStatus.STARTED,
            })).toBe(false);
        });

        it('should disable a command that would not change the status', () => {
            expect(isAnalysisNodeApprovalCommandDisabled({
                command: 'approve',
                approvalStatus: AnalysisNodeApprovalStatus.APPROVED,
                analysisBuildStatus: ProcessStatus.EXECUTED,
            })).toBe(true);
            expect(isAnalysisNodeApprovalCommandDisabled({
                command: 'reject',
                approvalStatus: AnalysisNodeApprovalStatus.REJECTED,
            })).toBe(true);
            expect(isAnalysisNodeApprovalCommandDisabled({
                command: 'reject',
                approvalStatus: AnalysisNodeApprovalStatus.APPROVED,
            })).toBe(false);
        });
    });
});
