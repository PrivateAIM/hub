/*
 * Copyright (c) 2026.
 *  Author Peter Placzek (tada5hi)
 *  For the full copyright and license information,
 *  view the LICENSE file that was distributed with this source code.
 */

import { AnalysisNodeApprovalStatus } from '@privateaim/core-kit';
import { fakeResponse } from '@privateaim/core-http-kit/testing';
import { ProcessStatus } from '@privateaim/kit';
import { flushPromises } from '@vue/test-utils';
import { Suspense, defineComponent, h } from 'vue';
import { describe, expect, it } from 'vitest';
import { FAnalysisBucketDownload } from '../../../src/components/analysis-bucket/FAnalysisBucketDownload';
import FAnalysisNodeInCard from '../../../src/components/analysis-node/FAnalysisNodeInCard.vue';
import FAnalysisNodeLane from '../../../src/components/analysis-node/FAnalysisNodeLane.vue';
import { createTestAnalysisNode } from '../../utils/factories';
import { mountClientVueComponent } from '../../utils';

describe('components/FAnalysisNodeInCard', () => {
    it('emits failed when the code download mint is rejected', async () => {
        const entity = createTestAnalysisNode();
        const failures : unknown[] = [];

        // FAnalysisBucket resolves in an async setup, which needs a Suspense
        // boundary the harness does not provide.
        const Host = defineComponent(() => () => h(Suspense, null, {
            default: () => h(FAnalysisNodeInCard, {
                entity,
                onFailed: (e: unknown) => {
                    failures.push(e);
                },
            }),
        }));

        const { wrapper } = mountClientVueComponent(
            Host,
            {},
            {
                core: {
                    'GET /analysis-buckets': () => ({
                        data: [{
                            id: 'AB1',
                            analysisId: entity.analysisId,
                            bucketId: 'B1',
                        }],
                        meta: { total: 1 },
                    }),
                    'POST /analyses/:id/storage/token': () => fakeResponse(403, { message: 'denied' }),
                },
            },
        );

        await flushPromises();

        await wrapper.findComponent(FAnalysisBucketDownload).trigger('click');
        await flushPromises();

        expect(failures[0]).toBeInstanceOf(Error);
    });

    it('renders a stopped node as stopped, not waiting', async () => {
        const entity = createTestAnalysisNode({
            approvalStatus: AnalysisNodeApprovalStatus.APPROVED,
            executionStatus: ProcessStatus.STOPPED,
        });

        const Host = defineComponent(() => () => h(Suspense, null, { default: () => h(FAnalysisNodeInCard, { entity }) }));

        const { wrapper } = mountClientVueComponent(Host, {}, {
            core: {
                'GET /analysis-buckets': () => ({
                    data: [],
                    meta: { total: 0 },
                }),
            },
        });

        await flushPromises();

        expect(wrapper.text()).toContain('stopped');
    });

    it('renders a stopped lane as stopped, not as the waiting dash', async () => {
        const entity = createTestAnalysisNode({
            approvalStatus: AnalysisNodeApprovalStatus.APPROVED,
            executionStatus: ProcessStatus.STOPPED,
        });

        const { wrapper } = mountClientVueComponent(FAnalysisNodeLane, { entity });

        await flushPromises();

        expect(wrapper.text()).toContain('stopped');
        expect(wrapper.text()).not.toContain('—');
    });
});
