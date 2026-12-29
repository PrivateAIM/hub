/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { ProcessStatus } from '@privateaim/kit';
import { describe, expect, it } from 'vitest';
import { h } from 'vue';
import FAnalysisStageRail from '../../../src/components/analysis/FAnalysisStageRail.vue';
import { mountClientVueComponent } from '../../utils';
import { createTestAnalysis } from '../../utils/factories';

describe('FAnalysisStageRail', () => {
    it('should show the approval after the build, as nodes approve the built image', () => {
        const entity = createTestAnalysis({
            configurationLocked: true,
            buildStatus: ProcessStatus.STARTED,
            buildProgress: 20,
            nodes: 2,
            nodesApproved: 0,
            distributionStatus: null,
            executionStatus: null,
        });

        const { wrapper } = mountClientVueComponent(() => h(FAnalysisStageRail, { entity, compact: true }));

        expect(wrapper.findAll('[role=img]').map((stage) => stage.attributes('aria-label'))).toEqual([
            'Configuration: locked',
            'Build: 20%',
            'Approval: 0 of 2',
            'Distribution: —',
            'Execution: —',
        ]);
    });
});
