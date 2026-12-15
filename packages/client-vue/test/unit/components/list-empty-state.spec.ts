/*
 * Copyright (c) 2026.
 *  Author Peter Placzek (tada5hi)
 *  For the full copyright and license information,
 *  view the LICENSE file that was distributed with this source code.
 */

import { contains } from '@rapiq/core';
import { VCEmptyState } from '@vuecs/elements';
import { describe, expect, it } from 'vitest';
import { flushPromises } from '@vue/test-utils';
import { 
    defineComponent, 
    h, 
    provide, 
    ref, 
} from 'vue';
import FAnalyses from '../../../src/components/analysis/FAnalyses';
import { ListFilterInjectionKey } from '../../../src/core';
import { mountClientVueComponent } from '../../utils';

describe('core/list empty state', () => {
    it('should title an empty list with its noMore content, and switch to noResults after a search', async () => {
        const { wrapper } = mountClientVueComponent(FAnalyses, {}, { core: { 'GET /analyses': () => ({ data: [], meta: { total: 0 } }) } });

        await flushPromises();

        const variant = () => wrapper.findComponent(VCEmptyState).props('variant');

        expect(wrapper.text()).toContain('No analyses yet');
        expect(variant()).toBe('empty');

        await wrapper.vm.load({ filters: contains('name', 'nothing-matches') });
        await flushPromises();

        expect(wrapper.text()).not.toContain('No analyses yet');
        expect(wrapper.text()).toContain('No results');
        expect(variant()).toBe('noResults');
        // Its Reset drops the search (list-search-reset.spec.ts).
        expect(wrapper.find('button').exists()).toBeTruthy();

        await wrapper.vm.load({ filters: {} });
        await flushPromises();

        expect(wrapper.text()).toContain('No analyses yet');
        expect(variant()).toBe('empty');
    });

    it('should read the filters a page holds outside the list, and reset them', async () => {
        const active = ref(true);
        let resets = 0;

        const host = defineComponent({
            setup() {
                provide(ListFilterInjectionKey, {
                    active,
                    reset: () => {
                        resets += 1;
                        active.value = false;
                    },
                });

                return () => h(FAnalyses, { query: { filters: { name: 'nothing-matches' } } });
            },
        });

        const { wrapper } = mountClientVueComponent(host, {}, { core: { 'GET /analyses': () => ({ data: [], meta: { total: 0 } }) } });

        await flushPromises();

        const state = () => wrapper.findComponent(VCEmptyState);

        expect(state().props('variant')).toBe('noResults');

        await state().find('button').trigger('click');
        await flushPromises();

        expect(resets).toBe(1);
        expect(state().props('variant')).toBe('empty');
    });
});
