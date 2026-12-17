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
} from 'vue';
import { describe, expect, it } from 'vitest';
import FProjectNodeAssignAction from '../../../src/components/project-node/FProjectNodeAssignAction';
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

    it('should scope the node assignment to the realm of the project', async () => {
        const entity = {
            id: 'project-id',
            name: 'project',
            realmId: 'realm-id',
        };

        const { wrapper } = mountClientVueComponent(
            defineComponent({
                setup() {
                    getCurrentInstance()?.appContext.app.use(installOverlays);
                    injectStore().permissionEvaluator.setPermissions([{ name: PermissionName.PROJECT_UPDATE }]);

                    return () => h('div', [h(Suspense, () => h(FProjectForm, { entity } as Record<string, any>))]);
                },
            }),
            {},
            {
                core: {
                    'GET /master-image-groups': () => ({ data: [], meta: { total: 0 } }),
                    'GET /nodes': () => ({
                        data: [{
                            id: 'node-id', 
                            name: 'node', 
                            type: 'default', 
                        }],
                        meta: {
                            total: 1, 
                            limit: 10, 
                            offset: 0, 
                        }, 
                    }),
                    'GET /project-nodes': () => ({ data: [], meta: { total: 0 } }),
                },
            },
        );

        await flush();
        await flush();

        expect(wrapper.findComponent(FProjectNodeAssignAction).props()).toMatchObject({
            projectId: 'project-id',
            nodeId: 'node-id',
            realmId: 'realm-id',
        });
    });
});
