/*
 * Copyright (c) 2026.
 *  Author Peter Placzek (tada5hi)
 *  For the full copyright and license information,
 *  view the LICENSE file that was distributed with this source code.
 */

import { flushPromises } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import FAnalysisConfigurationStep from '../../../src/components/analysis/steps/FAnalysisConfigurationStep.vue';
import { createTestAnalysis } from '../../utils/factories';
import { mountClientVueComponent } from '../../utils';

/**
 * The harness installs no vue-router: the anchors come from VCLink's string
 * fallback (@vuecs/link 2.2.0), which is what a routerless host gets.
 */
describe('components/FAnalysisConfigurationStep', () => {
    it('should render the supplied nodes and image links as anchors without a router', async () => {
        const entity = createTestAnalysis();

        const { wrapper } = mountClientVueComponent(FAnalysisConfigurationStep, {
            entity,
            nodesLink: `/analyses/${entity.id}/setup/nodes`,
            imageLink: `/analyses/${entity.id}/setup/image`,
        });

        await flushPromises();

        const links = wrapper.findAll('a');
        const nodes = links.find((link) => link.text().includes('Node(s) Assignment'));
        const image = links.find((link) => link.text().trim() === 'Image');

        expect(nodes?.attributes('href')).toBe(`/analyses/${entity.id}/setup/nodes`);
        expect(image?.attributes('href')).toBe(`/analyses/${entity.id}/setup/image`);
    });
});
