/*
 * Copyright (c) 2026.
 *  Author Peter Placzek (tada5hi)
 *  For the full copyright and license information,
 *  view the LICENSE file that was distributed with this source code.
 */

import { contains } from '@rapiq/core';
import { VCEmptyState } from '@vuecs/elements';
import { VCListItem } from '@vuecs/list';
import { flushPromises } from '@vue/test-utils';
import { defineComponent, h } from 'vue';
import { describe, expect, it } from 'vitest';
import FAnalyses from '../../../src/components/analysis/FAnalyses';
import { FSearch } from '../../../src/components/utility/search/FSearch';
import { mountClientVueComponent } from '../../utils';

// FSearch debounces input by 300 ms.
const waitForDebounce = () => new Promise((resolve) => {
    setTimeout(resolve, 350);
});

const query = { filters: { realmId: 'realm-1' } };

const handlers = {
    core: {
        // A search matches nothing; the unsearched list has one row.
        'GET /analyses': (request: { url: string }) => (decodeURIComponent(request.url).includes('contains(') ?
            { data: [], meta: { total: 0 } } :
            { data: [{ id: 'a1', name: 'analysis' }], meta: { total: 1 } }),
    },
};

function mountWithSearch() {
    const Harness = defineComponent({
        setup() {
            return () => h(FAnalyses, { query }, {
                header: (props: Record<string, any>) => h(FSearch, {
                    fields: ['name'],
                    load: props.load,
                    meta: props.meta,
                }),
            });
        },
    });

    return mountClientVueComponent(Harness, {}, handlers);
}

const lastURL = (requests: { url: string }[]) => decodeURIComponent(requests.at(-1)!.url);

describe('core/list empty-state reset', () => {
    it('should clear the FSearch text and reload from offset 0 with the scoping filters kept', async () => {
        const { wrapper, coreClient } = mountWithSearch();

        await flushPromises();

        await wrapper.find('input').setValue('nothing');
        await waitForDebounce();
        await flushPromises();

        expect(lastURL(coreClient.requests)).toContain("contains(name,'nothing')");

        const emptyState = wrapper.findComponent(VCEmptyState);

        expect(emptyState.props('variant')).toBe('noResults');
        expect(emptyState.attributes('role')).toBe('status');

        const count = coreClient.requests.length;

        await emptyState.find('button').trigger('click');
        await flushPromises();

        expect(coreClient.requests).toHaveLength(count + 1);

        const url = lastURL(coreClient.requests);

        expect(url).not.toContain('contains(');
        expect(url).toContain('realm-1');
        // rapiq omits the default offset 0 from the URL.
        expect(url).not.toMatch(/page\[offset\]=[1-9]/);

        expect((wrapper.find('input').element as HTMLInputElement).value).toBe('');
        expect(wrapper.findComponent(VCEmptyState).exists()).toBeFalsy();
        expect(wrapper.findAllComponents(VCListItem)).toHaveLength(1);
    });

    it('should drop a search still debouncing when reset', async () => {
        const { wrapper, coreClient } = mountWithSearch();

        await flushPromises();

        await wrapper.find('input').setValue('nothing');
        await waitForDebounce();
        await flushPromises();

        await wrapper.find('input').setValue('pending');
        await wrapper.findComponent(VCEmptyState).find('button').trigger('click');
        await waitForDebounce();
        await flushPromises();

        expect(coreClient.requests.some((request) => decodeURIComponent(request.url).includes('pending'))).toBeFalsy();
        expect((wrapper.find('input').element as HTMLInputElement).value).toBe('');
    });

    it('should reload without the search when no FSearch is registered', async () => {
        const { wrapper, coreClient } = mountClientVueComponent(FAnalyses, { query }, handlers);

        await flushPromises();

        await wrapper.vm.load({
            filters: contains('name', 'nothing'),
            pagination: { offset: 10 },
        });
        await flushPromises();

        expect(lastURL(coreClient.requests)).toContain('page[offset]=10');

        await wrapper.findComponent(VCEmptyState).find('button').trigger('click');
        await flushPromises();

        const url = lastURL(coreClient.requests);

        expect(url).not.toContain('contains(');
        expect(url).toContain('realm-1');
        // rapiq omits the default offset 0 from the URL.
        expect(url).not.toMatch(/page\[offset\]=[1-9]/);
    });
});
