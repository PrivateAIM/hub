/*
 * Copyright (c) 2026.
 *  Author Peter Placzek (tada5hi)
 *  For the full copyright and license information,
 *  view the LICENSE file that was distributed with this source code.
 */

import { contains } from '@rapiq/core';
import { describe, expect, it } from 'vitest';
import { flushPromises } from '@vue/test-utils';
import type { Analysis } from '@privateaim/core-kit';
import { defineComponent, h, ref } from 'vue';
import type { List, ListMeta } from '../../../src/core';
import FAnalyses from '../../../src/components/analysis/FAnalyses';
import { createTestAnalysis } from '../../utils/factories';
import { mountClientVueComponent } from '../../utils';

function mountList(query: () => Record<string, any>) {
    // The list API is exposed via setup.expose, which the component type does not carry.
    const listRef = ref<Pick<List<Analysis>, 'load' | 'reload'> | null>(null);

    const host = defineComponent({
        setup() {
            return () => h(FAnalyses, { ref: listRef, query: query() }, { item: (props: { data: { name: string } }) => h('div', props.data.name) });
        },
    });

    const mounted = mountClientVueComponent(host, {}, { core: { 'GET /analyses': () => ({ data: [createTestAnalysis()], meta: { total: 1 } }) } });

    return { ...mounted, listRef };
}

describe('core/list reload', () => {
    it('should keep the search of the last load when the query changes', async () => {
        const sort = ref<'ASC' | 'DESC'>('DESC');
        const { coreClient, listRef } = mountList(() => ({ sorts: { updatedAt: sort.value } }));

        await flushPromises();

        // what FSearch sends
        await listRef.value!.load({ filters: contains('name', 'heron') as ListMeta<Analysis>['filters'], pagination: { offset: 0 } });
        await flushPromises();

        sort.value = 'ASC';
        await flushPromises();
        await listRef.value!.reload({ pagination: { offset: 0 } });
        await flushPromises();

        const last = decodeURIComponent(coreClient.requests.at(-1)!.url);

        expect(last).toContain('heron');
        expect(last).toContain('sort=updatedAt');
        expect(last).not.toContain('-updatedAt');
    });

    it('should drop the search once a load cleared it', async () => {
        const { coreClient, listRef } = mountList(() => ({}));

        await flushPromises();

        await listRef.value!.load({ filters: contains('name', 'heron') as ListMeta<Analysis>['filters'] });
        await listRef.value!.load({ filters: {} });
        await listRef.value!.reload();
        await flushPromises();

        expect(decodeURIComponent(coreClient.requests.at(-1)!.url)).not.toContain('heron');
    });
});
