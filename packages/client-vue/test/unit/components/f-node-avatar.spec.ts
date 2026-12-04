/*
 * Copyright (c) 2026.
 *  Author Peter Placzek (tada5hi)
 *  For the full copyright and license information,
 *  view the LICENSE file that was distributed with this source code.
 */

import { describe, expect, it } from 'vitest';
import FNodeAvatar from '../../../src/components/node/FNodeAvatar.vue';
import { mountClientVueComponent } from '../../utils';

describe('components/FNodeAvatar', () => {
    it.each([
        ['cologne', 'CO'],
        ['node4', 'N4'],
        ['node20', '20'],
        ['node-mhh', 'MH'],
        ['---', '?'],
    ])('should abbreviate %s as %s', (name, initials) => {
        const { wrapper } = mountClientVueComponent(FNodeAvatar, { name });

        expect(wrapper.text()).toBe(initials);
    });

    it('should name the node and its state for assistive technology', () => {
        const { wrapper } = mountClientVueComponent(FNodeAvatar, { name: 'node4', status: 'pending' });

        expect(wrapper.attributes('role')).toBe('img');
        expect(wrapper.attributes('aria-label')).toBe('node4, pending');
    });

    it('should show the given text in place of the initials', () => {
        const { wrapper } = mountClientVueComponent(FNodeAvatar, { name: '2 more nodes', text: '+2' });

        expect(wrapper.text()).toBe('+2');
        expect(wrapper.attributes('aria-label')).toBe('2 more nodes');
    });
});
