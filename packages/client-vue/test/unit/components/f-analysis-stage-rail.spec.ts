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

    it.each([true, false])('should not show a running step in the colour of errors (compact: %s)', (compact) => {
        const entity = createTestAnalysis({
            configurationLocked: true, 
            buildStatus: ProcessStatus.EXECUTING, 
            buildProgress: 20, 
        });

        const { wrapper } = mountClientVueComponent(() => h(FAnalysisStageRail, { entity, compact }));

        expect(wrapper.html()).toContain('border-info-600');
        expect(wrapper.html()).not.toMatch(/primary|error/);
    });

    it.each([
        ['locked', { configurationLocked: true }],
        ['image missing', { configurationImageValid: false }],
        ['entrypoint missing', { configurationEntrypointValid: false, configurationNodesValid: false }],
        ['nodes missing', { configurationNodesValid: false }],
        ['unlocked', {}],
    ])('should tell that the configuration is: %s', (word, input) => {
        const entity = createTestAnalysis({
            configurationLocked: false,
            configurationImageValid: true,
            configurationEntrypointValid: true,
            configurationNodesValid: true,
            ...input,
        });

        const { wrapper } = mountClientVueComponent(() => h(FAnalysisStageRail, { entity, compact: true }));

        expect(wrapper.find('[role=img]').attributes('aria-label')).toBe(`Configuration: ${word}`);
    });
});
