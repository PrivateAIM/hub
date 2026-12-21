/*
 * Copyright (c) 2026.
 *  Author Peter Placzek (tada5hi)
 *  For the full copyright and license information,
 *  view the LICENSE file that was distributed with this source code.
 */

import { fakeResponse } from '@privateaim/core-http-kit/testing';
import { flushPromises } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import FRegistryForm from '../../../src/components/registry/FRegistryForm';
import { mountClientVueComponent } from '../../utils';

const UUID = '3f0c1b52-6d0e-4c8e-9a55-0a4b8f0e7c11';
const INVALID = 'The value is invalid';

describe('form server issues', () => {
    it('should show the issues of a refused save on the fields they name', async () => {
        const { wrapper } = mountClientVueComponent(
            FRegistryForm,
            {
                entity: {
                    id: UUID,
                    name: 'harbor',
                    host: 'harbor.test',
                    accountName: 'robot',
                },
            },
            {
                core: {
                    'POST /registries/:id': () => fakeResponse(400, {
                        code: 'invalid_input',
                        message: 'The input is invalid.',
                        issues: [{
                            type: 'item',
                            code: 'value_invalid',
                            path: ['host'],
                            message: 'The host is already registered.',
                        }],
                    }),
                },
            },
        );

        // a click submits a connected form only
        document.body.append(wrapper.element);

        await flushPromises();
        expect(wrapper.text()).not.toContain(INVALID);

        (wrapper.find('button[type="submit"]').element as HTMLButtonElement).click();
        await flushPromises();

        // the field shows the issue, by its code
        expect(wrapper.text()).toContain(INVALID);

        const host = wrapper.findAll('input').find((input) => (input.element as HTMLInputElement).value === 'harbor.test');

        await host?.setValue('other.test');
        await flushPromises();

        expect(wrapper.text()).not.toContain(INVALID);

        wrapper.unmount();
    });
});
