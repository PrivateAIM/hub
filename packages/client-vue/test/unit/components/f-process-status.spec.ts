/*
 * Copyright (c) 2026.
 *  Author Peter Placzek (tada5hi)
 *  For the full copyright and license information,
 *  view the LICENSE file that was distributed with this source code.
 */

import { ProcessStatus } from '@privateaim/kit';
import { describe, expect, it } from 'vitest';
import { h } from 'vue';
import FProcessStatus from '../../../src/components/FProcessStatus.vue';
import { mountClientVueComponent } from '../../utils';

type SlotProps = {
    classSuffix: string,
    iconName: string,
    iconClass: string
};

function readSlotProps(value: `${ProcessStatus}` | null): SlotProps {
    const { wrapper } = mountClientVueComponent(() => h(FProcessStatus, { value }, {
        default: ({
            classSuffix,
            iconName,
            iconClass,
        }: SlotProps) => h('i', {
            'data-suffix': classSuffix,
            'data-icon': iconName,
            'data-class': iconClass,
        }),
    }));

    const attributes = wrapper.get('i').attributes();

    return {
        classSuffix: attributes['data-suffix'],
        iconName: attributes['data-icon'],
        iconClass: attributes['data-class'],
    };
}

const running = {
    classSuffix: 'primary',
    iconName: 'fa6-solid:rotate',
    iconClass: 'animate-spin',
};

// a Record, so a new status does not compile without an expectation
const expectations: Record<ProcessStatus, SlotProps> = {
    [ProcessStatus.STARTING]: running,
    [ProcessStatus.STARTED]: running,
    [ProcessStatus.EXECUTING]: running,
    [ProcessStatus.STOPPING]: { ...running, classSuffix: 'warning' },
    [ProcessStatus.STOPPED]: {
        classSuffix: 'primary',
        iconName: 'fa6-solid:xmark',
        iconClass: 'text-sm',
    },
    [ProcessStatus.EXECUTED]: {
        classSuffix: 'success',
        iconName: 'fa6-solid:check',
        iconClass: '',
    },
    [ProcessStatus.FAILED]: {
        classSuffix: 'danger',
        iconName: 'fa6-solid:xmark',
        iconClass: 'text-sm',
    },
};

describe('components/FProcessStatus', () => {
    it.each(Object.values(ProcessStatus))('should show the icon of %s', (status) => {
        expect(readSlotProps(status)).toEqual(expectations[status]);
    });

    it('should show a question mark only without a status', () => {
        expect(readSlotProps(null).iconName).toEqual('fa6-solid:question');
    });
});
