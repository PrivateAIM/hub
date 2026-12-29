/*
 * Copyright (c) 2026.
 *  Author Peter Placzek (tada5hi)
 *  For the full copyright and license information,
 *  view the LICENSE file that was distributed with this source code.
 */

import { injectStore } from '@authup/client-web-kit';
import { PermissionName } from '@privateaim/kit';
import installOverlays from '@vuecs/overlays';
import {
    Suspense,
    defineComponent,
    getCurrentInstance,
    h,
    reactive,
} from 'vue';
import { describe, expect, it } from 'vitest';
import { FProjectForm } from '../../../src/components/project/FProjectForm';
import { mountClientVueComponent } from '../../utils';

const flush = () => new Promise((resolve) => {
    setTimeout(resolve, 0);
});

/**
 * Attaching a node requires PROJECT_UPDATE server-side, so a caller holding
 * only PROJECT_CREATE must not be offered the node picker: its picks would
 * fail after the project was already created.
 */
describe('FProjectForm', () => {
    it('should hide the node picker without project_update', async () => {
        const { wrapper, coreClient } = mountClientVueComponent(
            FProjectForm,
            {},
            { core: { 'GET /master-image-groups': () => ({ data: [], meta: { total: 0 } }) } },
        );

        await flush();

        expect(wrapper.text()).toContain('requires the project_update permission');
        expect(coreClient.requests.filter((request) => request.url.includes('/nodes'))).toHaveLength(0);
    });

    it('should group the fields in two form sections', async () => {
        const { wrapper } = mountClientVueComponent(
            FProjectForm,
            {},
            { core: { 'GET /master-image-groups': () => ({ data: [], meta: { total: 0 } }) } },
        );

        await flush();

        const sections = wrapper.findAll('.vc-form-section');

        expect(sections).toHaveLength(2);

        const [details, nodes] = sections;

        expect(details.find('.vc-form-section-title').text()).toBe('General');
        expect(details.attributes('data-columns')).toBe('2');
        expect(details.findAll('input').length).toBeGreaterThanOrEqual(2);
        expect(details.find('textarea').exists()).toBe(true);
        // The textarea's group spans both columns.
        expect(details.find('textarea').element.closest('.vc-form-section-full')).not.toBeNull();

        expect(nodes.find('.vc-form-section-title').text()).toBe('Nodes');
        expect(nodes.attributes('data-columns')).toBe('1');
        expect(nodes.text()).toContain('requires the project_update permission');
        expect(wrapper.find('hr').exists()).toBe(false);
    });

    it('should leave the nodes of an existing project to its own page', async () => {
        const entity = {
            id: 'project-id',
            name: 'project',
            realmId: 'realm-id',
        };

        const { wrapper, coreClient } = mountClientVueComponent(
            defineComponent({
                setup() {
                    getCurrentInstance()?.appContext.app.use(installOverlays);
                    injectStore().permissionEvaluator.setPermissions([{ name: PermissionName.PROJECT_UPDATE }]);

                    return () => h('div', [h(Suspense, () => h(FProjectForm, { entity } as Record<string, any>))]);
                },
            }),
            {},
            { core: { 'GET /master-image-groups': () => ({ data: [], meta: { total: 0 } }) } },
        );

        await flush();
        await flush();

        expect(wrapper.findAll('.vc-form-section')).toHaveLength(1);
        expect(coreClient.requests.filter((request) => request.url.includes('nodes'))).toHaveLength(0);
    });

    describe('of an existing project', () => {
        const mountEntity = async () => {
            const entity = reactive<Record<string, any>>({
                id: 'project-id',
                name: 'project',
                displayName: 'Project',
                description: 'Before',
                nodes: 1,
                updatedAt: '2026-01-01T00:00:00.000Z',
            });

            let gate: Promise<void> | undefined;

            const { wrapper, coreClient } = mountClientVueComponent(
                defineComponent({
                    setup() {
                        // the caller keeps the entity current, in place
                        const onUpdated = (data: Record<string, any>) => Object.assign(entity, data);

                        return () => h('div', [h(FProjectForm, { entity, onUpdated } as Record<string, any>)]);
                    },
                }),
                {},
                {
                    core: {
                        'GET /master-image-groups': () => ({ data: [], meta: { total: 0 } }),
                        'POST /projects/:id': async (request: { body?: unknown }) => {
                            const body = { ...request.body as Record<string, any> };

                            await gate;

                            return {
                                data: {
                                    ...entity,
                                    ...body,
                                    description: body.description.trim(),
                                    updatedAt: '2026-01-03T00:00:00.000Z',
                                },
                                meta: {},
                            };
                        },
                    },
                },
            );

            await flush();

            return {
                change: async (data: Record<string, any>) => {
                    Object.assign(entity, data);
                    await flush();
                },
                coreClient,
                description: wrapper.find('textarea'),
                entity,
                hold: () => {
                    const { promise, resolve } = Promise.withResolvers<void>();

                    gate = promise;

                    return resolve;
                },
                getValues: () => wrapper.findAll<HTMLInputElement>('input').map((el) => el.element.value),
                save: async () => {
                    await wrapper.findAll('button').find((el) => /update/i.test(el.text()))!.trigger('click');
                    await flush();
                },
            };
        };

        it('should keep unsaved input when somebody else changes the project', async () => {
            const form = await mountEntity();

            await form.description.setValue('Typed');
            await form.change({ nodes: 2, updatedAt: '2026-01-02T00:00:00.000Z' });

            expect(form.description.element.value).toBe('Typed');

            await form.change({ description: 'Elsewhere', updatedAt: '2026-01-02T00:00:01.000Z' });

            expect(form.description.element.value).toBe('Typed');
        });

        it('should show the change of somebody else in an untouched field', async () => {
            const form = await mountEntity();

            await form.description.setValue('Typed');
            await form.change({ displayName: 'Renamed', updatedAt: '2026-01-02T00:00:00.000Z' });

            expect(form.getValues()).toContain('Renamed');
            expect(form.description.element.value).toBe('Typed');
        });

        it('should follow the saved project after a save', async () => {
            const form = await mountEntity();

            await form.description.setValue('Typed  ');
            await form.save();

            expect(form.entity.description).toBe('Typed');
            expect(form.description.element.value).toBe('Typed');

            await form.change({ description: 'Elsewhere', updatedAt: '2026-01-04T00:00:00.000Z' });

            expect(form.description.element.value).toBe('Elsewhere');
        });

        it('should keep what is typed while a save runs', async () => {
            const form = await mountEntity();
            const release = form.hold();

            await form.description.setValue('Typed');
            await form.save();
            await form.description.setValue('Typed more');
            release();
            await flush();
            await flush();

            expect(form.entity.description).toBe('Typed');
            expect(form.description.element.value).toBe('Typed more');
        });
    });
});
