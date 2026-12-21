/*
 * Copyright (c) 2026.
 *  Author Peter Placzek (tada5hi)
 *  For the full copyright and license information,
 *  view the LICENSE file that was distributed with this source code.
 */

import { flushPromises } from '@vue/test-utils';
import type { DOMWrapper } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import FAnalysisBasicForm from '../../../src/components/analysis/FAnalysisBasicForm.vue';
import FNodeClientCredentials from '../../../src/components/node/FNodeClientCredentials.vue';
import FNodeCrypto from '../../../src/components/node/FNodeCrypto.vue';
import FNodeRegistryCredentials from '../../../src/components/node/FNodeRegistryCredentials.vue';
import FRegistryProjectForm from '../../../src/components/registry-project/FRegistryProjectForm';
import { mountClientVueComponent } from '../../utils';

/**
 * Since @vuecs/forms 5.11 a VCFormGroup labels its control (`<label for>`)
 * and describes it (`aria-describedby`) with its hint and validation
 * messages. Two consequences pinned here:
 *
 * - a hint counts only inside the group's hint slot, not as loose markup;
 * - whatever sits in the label names the control, so the copy and reveal
 *   buttons must stay out of it (or the input is announced "Secret Reveal Copy").
 */

type Control = DOMWrapper<Element>;

// The forms render no portal: the component's own subtree holds every target.
const rootOf = (control: Control) => control.element.closest('[data-v-app]');

const labelOf = (control: Control) => {
    const id = control.attributes('id');

    return id ? rootOf(control).querySelector(`label[for="${CSS.escape(id)}"]`) : null;
};

const describedBy = (control: Control) => (control.attributes('aria-describedby') ?? '')
    .split(' ')
    .filter((id) => id.length > 0)
    .map((id) => rootOf(control)?.querySelector(`[id="${CSS.escape(id)}"]`)?.textContent?.trim() ?? '');

const expectLabelledWithoutButtons = (controls: Control[], names: string[]) => {
    expect(controls).toHaveLength(names.length);

    controls.forEach((control, index) => {
        const label = labelOf(control);

        expect(label).not.toBeNull();
        expect(label?.textContent?.trim()).toBe(names[index]);
        expect(label?.querySelector('button')).toBeNull();
    });
};

const node = {
    id: 'node-1',
    name: 'test-node',
    realmId: 'realm-1',
    clientId: 'client-1',
    registryId: 'registry-1',
    registryProjectId: 'project-1',
};

describe('VCFormGroup labels and hints', () => {
    it('should describe the analysis name input by its hint', async () => {
        const { wrapper } = mountClientVueComponent(
            FAnalysisBasicForm,
            {},
            { core: { 'GET /projects': () => ({ data: [], meta: { total: 0 } }) } },
        );

        await flushPromises();

        const name = wrapper.findAll('input').find((input) => labelOf(input)?.textContent?.trim() === 'Name');

        expect(name).toBeDefined();
        expect(describedBy(name!).join(' ')).toContain('URL-friendly identifier');
    });

    it('should name the client credential inputs by their label alone and describe the secret', async () => {
        const { wrapper } = mountClientVueComponent(
            FNodeClientCredentials,
            { entity: node },
            {
                core: {
                    'GET /nodes/:id/client/credentials': () => ({
                        id: 'client-1',
                        name: 'node-client',
                        displayName: null,
                        secret: 'secret',
                    }),
                },
            },
        );

        await flushPromises();

        const inputs = wrapper.findAll('input');

        expectLabelledWithoutButtons(inputs, ['Client ID', 'Name', 'Display Name', 'Secret']);
        expect(describedBy(inputs[3])).toEqual(['Leave empty to generate a new secret.']);
        // The actions are still offered next to the inputs.
        expect(wrapper.findAll('button').map((button) => button.text())).toEqual(expect.arrayContaining(['Copy', 'Reveal']));
    });

    it('should name the registry credential inputs by their label alone', async () => {
        const { wrapper } = mountClientVueComponent(
            FNodeRegistryCredentials,
            { entity: node },
            {
                core: {
                    'GET /nodes/:id/registry/credentials': () => ({
                        host: 'harbor.test',
                        externalName: 'project',
                        accountName: 'robot',
                        accountSecret: 'secret',
                    }),
                },
            },
        );

        await flushPromises();

        expectLabelledWithoutButtons(wrapper.findAll('input'), ['Host', 'Project', 'Account Name', 'Secret']);
    });

    it('should name the key textareas by their label alone', async () => {
        const { wrapper } = mountClientVueComponent(FNodeCrypto, { entity: { ...node, publicKey: 'pk' } });

        await flushPromises();

        expectLabelledWithoutButtons(wrapper.findAll('textarea'), ['PublicKey', 'PrivateKey']);
    });

    it('should describe the registry project external name by its hint, without the actions', async () => {
        const project = {
            id: 'registry-project-1',
            name: 'project',
            externalName: 'external',
            type: 'node',
            registryId: 'registry-1',
        };
        const { wrapper } = mountClientVueComponent(FRegistryProjectForm, { entity: project, registryId: 'registry-1' });

        await flushPromises();

        const externalName = () => wrapper.findAll('input').find((input) => labelOf(input)?.textContent?.trim() === 'External Name');

        expect(externalName()).toBeDefined();
        expect(describedBy(externalName()!)).toEqual(['Choose an externalName or generate one.']);

        await externalName()!.setValue('renamed');
        await flushPromises();

        const description = describedBy(externalName()!).join(' ');

        expect(description).toContain('Renaming queues an artifact copy and verification.');
        expect(description).toContain('Pause registry writers before renaming.');
        expect(description).not.toContain('Generate');
        expect(description).not.toContain('Reset');
        // The actions are still offered next to the input.
        expect(wrapper.findAll('button').map((button) => button.text())).toEqual(expect.arrayContaining(['Generate', 'Reset']));
    });
});
