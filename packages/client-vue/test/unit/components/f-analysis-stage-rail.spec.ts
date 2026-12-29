/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { Analysis } from '@privateaim/core-kit';
import { ProcessStatus } from '@privateaim/kit';
import { describe, expect, it } from 'vitest';
import { h } from 'vue';
import FAnalysisStageRail from '../../../src/components/analysis/FAnalysisStageRail.vue';
import type { AnalysisStageCurrent } from '../../../src/components/analysis/types';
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

    describe('with a current step', () => {
        const mountRail = (current: AnalysisStageCurrent | undefined, input: Partial<Analysis> = {}) => {
            const entity = createTestAnalysis({ configurationLocked: true, ...input });

            return mountClientVueComponent(() => h(FAnalysisStageRail, {
                entity, 
                compact: true, 
                current, 
            })).wrapper;
        };

        it('should show dots only unless asked for more', () => {
            expect(mountRail(undefined).text()).toBe('');
        });

        it.each([
            ['build', '20%', 'Build', '2'],
            ['approval', '2 of 5', 'Approval', '3'],
            ['execution', 'failed', 'Execution', '5'],
        ] as const)('should show the status of %s below its dot', (step, status, name, column) => {
            const wrapper = mountRail({
                step, 
                status, 
                statusClass: 'text-info-700', 
            });
            const names = wrapper.findAll('[data-name]');

            expect(names.map((el) => el.text())).toEqual(['Config', 'Build', 'Approval', 'Distribution', 'Execution']);
            expect(names.filter((el) => el.classes('font-bold')).map((el) => el.text())).toEqual([name]);

            const caption = wrapper.find('[data-status]');

            expect((caption.element as HTMLElement).style.gridColumn).toBe(column);
            expect(caption.classes()).toContain('text-info-700');
            expect(caption.text()).toBe(status);
            expect(wrapper.find('.sr-only').text()).toBe(`${name}: ${status}`);
        });

        it('should let the status of the configuration run to the right', () => {
            const wrapper = mountRail(
                { step: 'configuration', status: 'entrypoint missing' },
                { configurationLocked: false },
            );
            const caption = wrapper.find('[data-status]');

            expect((caption.element as HTMLElement).style.gridColumn.replace(/\s/g, '')).toBe('1/-1');
            expect(caption.text()).toBe('entrypoint missing');
            expect(wrapper.find('.sr-only').text()).toBe('Configuration: entrypoint missing');
            expect(wrapper.find('[role=img]').attributes('aria-label')).toBe('Configuration: image missing');
        });

        it('should show no status for a finished analysis', () => {
            const wrapper = mountRail(
                { step: 'execution', status: 'completed' },
                { executionStatus: ProcessStatus.EXECUTED },
            );

            expect(wrapper.find('[data-status]').text()).toBe('');
            expect(wrapper.findAll('[data-name]').at(-1)!.classes()).toContain('font-bold');
            expect(wrapper.find('.sr-only').text()).toBe('Execution: completed');
        });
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
