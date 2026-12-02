/*
 * Copyright (c) 2026.
 *  Author Peter Placzek (tada5hi)
 *  For the full copyright and license information,
 *  view the LICENSE file that was distributed with this source code.
 */

import type { Log } from '@privateaim/telemetry-kit';
import { LogChannel, LogLevel } from '@privateaim/telemetry-kit';
import { describe, expect, it } from 'vitest';
import FLog from '../../../src/components/log/FLog';
import { mountClientVueComponent } from '../../utils';

function createLog(message: string) : Log {
    return {
        time: new Date().toISOString(),
        message,
        level: LogLevel.ERROR,
        service: 'server-core-worker',
        channel: LogChannel.SYSTEM,
        labels: {},
    };
}

describe('FLog', () => {
    it('should keep the layout of a multi-line message', () => {
        const message = 'Building image failed:\n│ └─ python >=3.8\n│    ├─ python [3.10.10]';
        const { wrapper } = mountClientVueComponent(FLog, { entity: createLog(message) });

        const element = wrapper.find('.line-message');

        expect(element.classes()).toContain('multiline');
        expect(element.text()).toContain('│ └─ python >=3.8');
    });

    it('should render a single-line message as before', () => {
        const { wrapper } = mountClientVueComponent(FLog, { entity: createLog('Reporting the image build as failed') });

        expect(wrapper.find('.line-message').classes()).not.toContain('multiline');
    });
});
