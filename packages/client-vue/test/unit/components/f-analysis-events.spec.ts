/*
 * Copyright (c) 2026.
 *  Author Peter Placzek (tada5hi)
 *  For the full copyright and license information,
 *  view the LICENSE file that was distributed with this source code.
 */

import type { AnalysisEvent } from '@privateaim/core-kit';
import { fakeResponse } from '@privateaim/core-http-kit/testing';
import { flushPromises } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import FAnalysisEventChanges from '../../../src/components/analysis-event/FAnalysisEventChanges.vue';
import FAnalysisEvents from '../../../src/components/analysis-event/FAnalysisEvents.vue';
import { mountClientVueComponent } from '../../utils';

function createEvent(input: Partial<AnalysisEvent> = {}): AnalysisEvent {
    return {
        id: 'e1',
        scope: 'entity',
        name: 'updated',
        refType: 'analysisNode',
        refId: 'an1',
        actorType: 'user',
        actorName: 'alice',
        data: {},
        createdAt: new Date().toISOString(),
        ...input,
    };
}

describe('FAnalysisEvents', () => {
    it('should load the events of the analysis', async () => {
        const { wrapper, coreClient } = mountClientVueComponent(
            FAnalysisEvents,
            { entityId: 'a1' },
            { core: { 'GET /analyses/:id/events': () => ({ data: [createEvent()], meta: { total: 1 } }) } },
        );

        await flushPromises();

        expect(coreClient.requests[0].url).toContain('analyses/a1/events');
        expect(wrapper.findAll('[data-analysis-event]')).toHaveLength(1);
        expect(wrapper.text()).toContain('alice');
    });

    it('should name the node or bucket each event is about', async () => {
        const { wrapper } = mountClientVueComponent(
            FAnalysisEvents,
            { entityId: 'a1' },
            {
                core: {
                    'GET /analyses/:id/events': () => ({
                        data: [
                            createEvent({
                                id: 'e1', 
                                refId: 'an1', 
                                target: { nodeId: 'n1', nodeName: 'node-a' }, 
                            }),
                            createEvent({
                                id: 'e2', 
                                refId: 'an2', 
                                target: { nodeId: 'n2', nodeName: 'node-b' }, 
                            }),
                            createEvent({
                                id: 'e3', 
                                refType: 'analysisBucket', 
                                target: { bucketType: 'CODE' }, 
                            }),
                            createEvent({ id: 'e4', refType: 'analysis' }),
                        ],
                        meta: { total: 4 },
                    }),
                },
            },
        );

        await flushPromises();

        const rows = wrapper.findAll('[data-analysis-event]');

        expect(rows[0].find('[data-analysis-event-target]').text()).toBe('(node-a)');
        expect(rows[1].find('[data-analysis-event-target]').text()).toBe('(node-b)');
        expect(rows[2].find('[data-analysis-event-target]').text()).toBe('(CODE bucket)');
        expect(rows[3].find('[data-analysis-event-target]').exists()).toBe(false);
    });

    it('should keep the answer to the latest query when an earlier one arrives last', async () => {
        const pending: Record<string, (value: unknown) => void> = {};

        const { wrapper } = mountClientVueComponent(
            FAnalysisEvents,
            { entityId: 'a1', query: { sorts: { createdAt: 'DESC' } } },
            {
                core: {
                    'GET /analyses/:id/events': ({ url }) => new Promise((resolve) => {
                        pending[decodeURIComponent(url).includes('-createdAt') ? 'DESC' : 'ASC'] = resolve;
                    }),
                },
            },
        );

        await flushPromises();
        await wrapper.setProps({ query: { sorts: { createdAt: 'ASC' } } });
        await flushPromises();

        pending.ASC({ data: [createEvent({ id: 'oldest', actorName: 'oldest' })], meta: { total: 1 } });
        await flushPromises();

        pending.DESC({ data: [createEvent({ id: 'newest', actorName: 'newest' })], meta: { total: 1 } });
        await flushPromises();

        expect(wrapper.text()).toContain('oldest');
        expect(wrapper.text()).not.toContain('newest');
        expect(wrapper.vm.busy).toBe(false);
    });

    it('should show no events when the analysis is out of reach', async () => {
        const { wrapper } = mountClientVueComponent(
            FAnalysisEvents,
            { entityId: 'a1' },
            { core: { 'GET /analyses/:id/events': () => fakeResponse(404, { message: 'not found' }) } },
        );

        await flushPromises();

        expect(wrapper.findAll('[data-analysis-event]')).toHaveLength(0);
        expect(wrapper.vm.denied).toBe(true);
    });
});

describe('FAnalysisEventChanges', () => {
    it('should show each status change', () => {
        const { wrapper } = mountClientVueComponent(FAnalysisEventChanges, {
            entity: createEvent({
                data: {
                    diff: {
                        approvalStatus: { next: 'approved', previous: null },
                        executionStatus: { next: 'started', previous: 'starting' },
                    },
                },
            }),
        });

        expect(wrapper.find('[data-analysis-event-change="approvalStatus"]').text()).toContain('- → approved');
        expect(wrapper.find('[data-analysis-event-change="executionStatus"]').text()).toContain('starting → started');
    });

    it('should show the fallback without a change', () => {
        const { wrapper } = mountClientVueComponent(FAnalysisEventChanges, { entity: createEvent() });

        expect(wrapper.find('[data-analysis-event-change]').exists()).toBe(false);
        expect(wrapper.text()).toBe('-');
    });
});
