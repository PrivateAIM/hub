/*
 * Copyright (c) 2026.
 *  Author Peter Placzek (tada5hi)
 *  For the full copyright and license information,
 *  view the LICENSE file that was distributed with this source code.
 */

import { RegistryProjectType } from '@privateaim/core-kit';
import { flushPromises } from '@vue/test-utils';
import { VCFormSelect } from '@vuecs/forms';
import { describe, expect, it } from 'vitest';
import type { Component } from 'vue';
import FRegistryProjectForm from '../../../src/components/registry-project/FRegistryProjectForm';
import FRegistryForm from '../../../src/components/registry/FRegistryForm';
import { mountClientVueComponent } from '../../utils';

const UUID = '3f0c1b52-6d0e-4c8e-9a55-0a4b8f0e7c11';

async function saveByClick(component: Component, props: Record<string, any>, route: string) {
    const { wrapper, coreClient } = mountClientVueComponent(
        component,
        props,
        { core: { [route]: () => ({ data: props.entity, meta: {} }) } },
    );

    // a click submits a connected form only
    document.body.append(wrapper.element);

    let prevented : boolean | undefined;

    document.body.addEventListener('submit', (event) => {
        prevented = event.defaultPrevented;
    }, { once: true });

    await flushPromises();
    (wrapper.find('button[type="submit"]').element as HTMLButtonElement).click();
    await flushPromises();

    const saves = coreClient.requests.filter((request) => request.method !== 'GET').length;

    wrapper.unmount();

    return { saves, prevented };
}

describe('registry forms', () => {
    const registry = {
        id: UUID,
        name: 'harbor',
        host: 'harbor.test',
        accountName: 'robot',
        accountSecret: 'secret-value',
    };
    const project = {
        id: UUID,
        name: 'project',
        externalName: 'external',
        type: RegistryProjectType.NODE,
        registryId: UUID,
    };

    // one save per click, and no page load by the browser's own submit
    it.each([
        ['FRegistryForm', FRegistryForm, { entity: registry }, 'POST /registries/:id'],
        ['FRegistryProjectForm', FRegistryProjectForm, { entity: project, registryId: UUID }, 'POST /registry-projects/:id'],
    ])('%s should save once per click', async (_name, component, props, route) => {
        expect(await saveByClick(component, props, route)).toEqual({ saves: 1, prevented: true });
    });

    it('should offer the registry project types by their stored value', async () => {
        const { wrapper } = mountClientVueComponent(FRegistryProjectForm, { entity: project, registryId: UUID });

        await flushPromises();

        const options = wrapper.findComponent(VCFormSelect).props('options') as { value: string }[];

        expect(options.map((option) => option.value).sort()).toEqual(Object.values(RegistryProjectType).sort());
    });
});
