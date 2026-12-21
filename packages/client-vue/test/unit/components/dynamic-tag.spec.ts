/*
 * Copyright (c) 2026.
 *  Author Peter Placzek (tada5hi)
 *  For the full copyright and license information,
 *  view the LICENSE file that was distributed with this source code.
 */

import { describe, expect, it } from 'vitest';
import FProcessStatus from '../../../src/components/FProcessStatus.vue';
import FAnalysisNodeExecutionStatus from '../../../src/components/analysis-node/FAnalysisNodeExecutionStatus.vue';
import ImageCommand from '../../../src/components/image/ImageCommand.vue';
import { mountClientVueComponent } from '../../utils';

// FProcessStatus renders a slot fallback (a fragment root), so read the
// rendered root from the markup rather than from `wrapper.element`.
const rootTagOf = (html: string) => {
    const template = document.createElement('template');

    template.innerHTML = html;

    return template.content.firstElementChild?.tagName;
};

// The `tag` prop of these wrappers renders through VCPrimitive, which keeps a
// safe tag and replaces a code-running or malformed one with a `div`.
describe('dynamic tag wrappers', () => {
    const cases = [
        {
            name: 'FProcessStatus', 
            component: FProcessStatus, 
            defaultTag: 'SPAN', 
        },
        {
            name: 'FAnalysisNodeExecutionStatus', 
            component: FAnalysisNodeExecutionStatus, 
            defaultTag: 'SPAN', 
        },
        {
            name: 'ImageCommand', 
            component: ImageCommand, 
            defaultTag: 'DIV', 
        },
    ];

    for (const {
        name, 
        component, 
        defaultTag, 
    } of cases) {
        it(`${name} should render its default tag`, () => {
            const { wrapper } = mountClientVueComponent(component);

            expect(rootTagOf(wrapper.html())).toBe(defaultTag);
        });

        it(`${name} should render a safe tag`, () => {
            const { wrapper } = mountClientVueComponent(component, { tag: 'li' });

            expect(rootTagOf(wrapper.html())).toBe('LI');
        });

        it(`${name} should fall back to a div for a code-running tag`, () => {
            const { wrapper } = mountClientVueComponent(component, { tag: 'script' });

            expect(rootTagOf(wrapper.html())).toBe('DIV');
            expect(wrapper.find('script').exists()).toBe(false);
        });
    }
});
