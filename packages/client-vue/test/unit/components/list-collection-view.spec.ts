/*
 * Copyright (c) 2026.
 *  Author Peter Placzek (tada5hi)
 *  For the full copyright and license information,
 *  view the LICENSE file that was distributed with this source code.
 */

import { VCEmptyState } from '@vuecs/elements';
import { flushPromises } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { defineComponent, h, ref } from 'vue';
import FEvents from '../../../src/components/event/FEvents.vue';
import FAnalyses from '../../../src/components/analysis/FAnalyses';
import FNodes from '../../../src/components/node/FNodes';
import { mountClientVueComponent } from '../../utils';

type Exposed = { busy: boolean, load: (input: Record<string, any>) => Promise<void> };

/**
 * What authup's `<AEntityCollectionView>` asks of the component it hosts: no load
 * on setup when told so, `load()` with a page, `busy` and `meta.total`.
 */
describe('lists hosted by a collection view', () => {
    it.each([
        ['FNodes', FNodes, 'core', 'GET /nodes'],
        ['FEvents', FEvents, 'telemetry', 'GET /events'],
    ] as const)('%s should load on request only and report the total', async (_name, component, service, route) => {
        const list = ref<Exposed | null>(null);
        const totals : unknown[] = [];

        const host = defineComponent({
            setup() {
                return () => h(component as any, {
                    ref: list, 
                    loadOnSetup: false, 
                    query: { sorts: { createdAt: 'DESC' } }, 
                }, {
                    body: () => h('div'),
                    footer: (props: { meta: { total?: number } }) => {
                        totals.push(props.meta.total);

                        return h('div');
                    },
                });
            },
        });

        const mounted = mountClientVueComponent(host, {}, {
            [service]: {
                [route]: () => ({
                    data: [],
                    meta: {
                        total: 12, 
                        limit: 10, 
                        offset: 10, 
                    }, 
                }), 
            }, 
        });
        const client = service === 'core' ? mounted.coreClient : mounted.telemetryClient;

        await flushPromises();
        expect(client.requests).toHaveLength(0);

        const pending = list.value!.load({ pagination: { limit: 10, offset: 10 } });

        expect(list.value!.busy).toBe(true);
        await pending;
        await flushPromises();

        expect(list.value!.busy).toBe(false);
        expect(client.requests).toHaveLength(1);
        expect(decodeURIComponent(client.requests[0]!.url)).toContain('page[offset]=10');
        expect(totals.at(-1)).toBe(12);
    });

    it('should take the props the view passes, not render them as attributes', async () => {
        const { wrapper } = mountClientVueComponent(FAnalyses, {
            hasAppliedFilters: true,
            reload: async () => {},
        }, { core: { 'GET /analyses': () => ({ data: [], meta: { total: 0 } }) } });

        await flushPromises();

        // the view narrows the query: an empty page is no result, not "No analyses yet"
        expect(wrapper.findComponent(VCEmptyState).props('variant')).toBe('noResults');
        expect(wrapper.attributes()).not.toHaveProperty('reload');
        expect(wrapper.attributes()).not.toHaveProperty('has-applied-filters');
    });

    it('should keep the list props FEvents has no use for off the DOM', async () => {
        const { wrapper } = mountClientVueComponent(FEvents, {
            realtime: true,
            footer: true,
            reload: async () => {},
        }, { telemetry: { 'GET /events': () => ({ data: [], meta: { total: 0 } }) } });

        await flushPromises();

        expect(wrapper.attributes()).not.toHaveProperty('reload');
        expect(wrapper.attributes()).not.toHaveProperty('realtime');
    });
});
