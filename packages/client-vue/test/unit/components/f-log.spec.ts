/*
 * Copyright (c) 2026.
 *  Author Peter Placzek (tada5hi)
 *  For the full copyright and license information,
 *  view the LICENSE file that was distributed with this source code.
 */

import type { Log } from '@privateaim/telemetry-kit';
import { LogChannel, LogLevel } from '@privateaim/telemetry-kit';
import { flushPromises } from '@vue/test-utils';
import { VCDropdownMenuContent } from '@vuecs/overlays';
import { describe, expect, it } from 'vitest';
import { LogColumn } from '../../../src/components/log/constants';
import FLog from '../../../src/components/log/FLog';
import { buildLogGridTemplate } from '../../../src/components/log/helpers';
import FLogs from '../../../src/components/log/FLogs.vue';
import { mountClientVueComponent } from '../../utils';

function createLog(message: string, level: `${LogLevel}` = LogLevel.ERROR, service = 'server-core-worker') : Log {
    return {
        time: '2026-12-01T14:02:11.000Z',
        message,
        level,
        service,
        channel: LogChannel.SYSTEM,
        labels: {},
    };
}

describe('FLog', () => {
    it('should render the time, level and message columns by default', () => {
        const { wrapper } = mountClientVueComponent(FLog, { entity: createLog('Building image', LogLevel.INFORMATIONAL), index: 2 });

        expect(wrapper.find('.log-row-number').text()).toBe('3');
        expect(wrapper.find('.log-row-time').attributes('datetime')).toBe('2026-12-01T14:02:11.000Z');
        expect(wrapper.find('.log-row-level').text()).toBe('info');
        expect(wrapper.find('.log-row-service').exists()).toBe(false);
        expect(wrapper.find('.log-row-channel').exists()).toBe(false);
        expect(wrapper.find('.log-row-summary').text()).toBe('Building image');
        expect(wrapper.find('.log-row-output').exists()).toBe(false);
        expect(wrapper.attributes('data-level')).toBe('info');
    });

    it('should show a multi-line message as a summary with preformatted output', () => {
        const message = 'Building image failed: code 1\n│ └─ python >=3.8\n│    ├─ python [3.10.10]\n';
        const { wrapper } = mountClientVueComponent(FLog, { entity: createLog(message) });

        expect(wrapper.find('.log-row-summary').text()).toBe('Building image failed: code 1');
        expect(wrapper.find('.log-row-output').text()).toBe('│ └─ python >=3.8\n│    ├─ python [3.10.10]');
    });

    it('should mark the row with its own syslog level', () => {
        const { wrapper } = mountClientVueComponent(FLog, { entity: createLog('down', LogLevel.CRITICAL) });

        expect(wrapper.attributes('data-level')).toBe('crit');
        expect(wrapper.classes()).toContain('log-level-crit');
    });
});

describe('FLog columns', () => {
    it('should render only the columns asked for, with matching tracks', () => {
        const { wrapper } = mountClientVueComponent(FLog, {
            entity: createLog('Building image', LogLevel.INFORMATIONAL),
            columns: [LogColumn.LEVEL],
        });

        expect(wrapper.find('.log-row-time').exists()).toBe(false);
        expect(wrapper.find('.log-row-service').exists()).toBe(false);
        expect(wrapper.find('.log-row-level').exists()).toBe(true);
        expect(wrapper.attributes('style')).toContain('grid-template-columns: 2.5rem 7ch minmax(0, 1fr)');
    });

    it('should render the service and channel columns when asked for', () => {
        const { wrapper } = mountClientVueComponent(FLog, {
            entity: createLog('Building image', LogLevel.INFORMATIONAL),
            columns: [LogColumn.SERVICE, LogColumn.CHANNEL],
        });

        expect(wrapper.find('.log-row-service').text()).toBe('server-core-worker');
        expect(wrapper.find('.log-row-channel').text()).toBe(LogChannel.SYSTEM);
        expect(wrapper.attributes('style')).toContain('grid-template-columns: 2.5rem 18ch 11ch minmax(0, 1fr)');
    });

    it('should keep the column order whatever order they are given in', () => {
        expect(buildLogGridTemplate([LogColumn.SERVICE, LogColumn.TIME]))
            .toBe('2.5rem 16ch 18ch minmax(0, 1fr)');
    });

    it('should emit open with the entry from its number and its row', async () => {
        const entity = createLog('Building image');
        const { wrapper } = mountClientVueComponent(FLog, { entity });

        await wrapper.find('.log-row-number').trigger('click');
        await wrapper.trigger('click');

        expect(wrapper.emitted('open')).toEqual([[entity], [entity]]);
    });
});

describe('FLogs', () => {
    const logs = [
        createLog('Reporting the image build as failed', LogLevel.ERROR, 'server-core'),
        createLog('Building image failed'),
        createLog('Building image', LogLevel.INFORMATIONAL),
        createLog('Worker unreachable', LogLevel.CRITICAL),
    ];

    async function mountLogs() {
        const { wrapper } = mountClientVueComponent(FLogs, { query: { filters: { labels: { refId: 'm1' } } } }, { telemetry: { 'GET /logs': () => ({ data: logs, meta: { total: logs.length } }) } });

        await flushPromises();

        return wrapper;
    }

    it('should offer a filter per level that occurs, most severe first, with counts', async () => {
        const wrapper = await mountLogs();

        const labels = wrapper.findAll('.log-filter button').map((button) => button.text().replace(/\s+/g, ' '));

        expect(labels).toEqual(['All 4', 'Critical 1', 'Error 2', 'Info 1']);
    });

    it('should narrow the entries to one level and keep their numbers', async () => {
        const wrapper = await mountLogs();

        await wrapper.findAll('.log-filter button')[3].trigger('click');

        const rows = wrapper.findAll('.log-row:not(.log-row-head)');

        expect(rows).toHaveLength(1);
        expect(rows[0].find('.log-row-number').text()).toBe('3');
        expect(wrapper.findAll('.log-filter button')[3].attributes('aria-pressed')).toBe('true');
    });

    it('should search messages and services, and say when nothing matches', async () => {
        const wrapper = await mountLogs();

        await wrapper.find('.log-search').setValue('server-core');
        expect(wrapper.findAll('.log-row:not(.log-row-head)')).toHaveLength(4);

        await wrapper.find('.log-search').setValue('reporting');
        expect(wrapper.findAll('.log-row:not(.log-row-head)')).toHaveLength(1);

        await wrapper.find('.log-search').setValue('nothing-matches');
        expect(wrapper.findAll('.log-row:not(.log-row-head)')).toHaveLength(0);
        expect(wrapper.find('.log-empty').text()).toBe('No log entries match.');
    });

    it('should let the column chooser fall back to the start side of the perpendicular axis', async () => {
        const wrapper = await mountLogs();

        await wrapper.find('.log-columns-trigger').trigger('keydown', { key: 'Enter' });
        await flushPromises();

        const content = wrapper.findComponent(VCDropdownMenuContent);

        expect(content.exists()).toBe(true);
        // Its trigger sits at the toolbar's end edge: with neither the bottom
        // nor the top free, the menu may still open towards the start.
        expect(content.props('fallbackAxisSideDirection')).toBe('start');
        expect(content.props('align')).toBe('end');
        expect(document.body.textContent).toContain('Columns');
    });
});
