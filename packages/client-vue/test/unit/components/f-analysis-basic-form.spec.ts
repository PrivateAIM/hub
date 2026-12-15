/*
 * Copyright (c) 2026.
 *  Author Peter Placzek (tada5hi)
 *  For the full copyright and license information,
 *  view the LICENSE file that was distributed with this source code.
 */

import { flushPromises } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import FAnalysisBasicForm from '../../../src/components/analysis/FAnalysisBasicForm.vue';
import { createTestAnalysis } from '../../utils/factories';
import { mountClientVueComponent } from '../../utils';

describe('FAnalysisBasicForm', () => {
    // The button submits the form natively: a click handler of its own on top
    // would save twice.
    it('should create the analysis once per click', async () => {
        const { wrapper, coreClient } = mountClientVueComponent(
            FAnalysisBasicForm,
            { projectId: '3f0c1b52-6d0e-4c8e-9a55-0a4b8f0e7c11' },
            { core: { 'POST /analyses': () => ({ data: createTestAnalysis(), meta: {} }) } },
        );

        // implicit submission needs a connected form
        document.body.append(wrapper.element);
        await flushPromises();

        (wrapper.find('button[type="submit"]').element as HTMLButtonElement).click();
        await flushPromises();

        expect(coreClient.requests.filter((request) => request.method === 'POST')).toHaveLength(1);

        wrapper.unmount();
    });
});
