/*
 * Copyright (c) 2026.
 *  Author Peter Placzek (tada5hi)
 *  For the full copyright and license information,
 *  view the LICENSE file that was distributed with this source code.
 */

import { fakeResponse } from '@privateaim/core-http-kit/testing';
import { ProjectNodeApprovalStatus } from '@privateaim/core-kit';
import { flushPromises } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import FProjectNodeStack from '../../../src/components/project/FProjectNodeStack.vue';
import { mountClientVueComponent } from '../../utils';
import {
    createTestNode,
    createTestProject,
    createTestProjectNode,
} from '../../utils/factories';

function createJoin(name: string, approvalStatus: ProjectNodeApprovalStatus | null) {
    const node = createTestNode({ name });

    return createTestProjectNode({
        approvalStatus,
        nodeId: node.id,
        node,
    });
}

describe('components/FProjectNodeStack', () => {
    it('should show rejected and pending nodes first and cap the avatars', async () => {
        const nodes = [
            createJoin('aachen', ProjectNodeApprovalStatus.APPROVED),
            createJoin('bonn', ProjectNodeApprovalStatus.APPROVED),
            createJoin('koeln', null),
            createJoin('essen', ProjectNodeApprovalStatus.REJECTED),
            createJoin('jena', ProjectNodeApprovalStatus.APPROVED),
        ];
        const entity = createTestProject({ nodes: nodes.length });

        const { wrapper, coreClient } = mountClientVueComponent(
            FProjectNodeStack,
            { entity },
            { core: { 'GET /project-nodes': () => ({ data: nodes, meta: { total: nodes.length } }) } },
        );

        await flushPromises();

        expect(coreClient.requests).toHaveLength(1);
        expect(coreClient.requests[0].url).toContain(entity.id);
        expect(coreClient.requests[0].url).toContain('node');

        const avatars = wrapper.findAll('[data-node-avatar]');

        expect(avatars.map((avatar) => avatar.attributes('aria-label'))).toEqual([
            'essen, rejected',
            'koeln, pending',
            'aachen, approved',
            '2 more nodes',
        ]);
        expect(avatars[0].text()).toBe('ES');
        expect(avatars[1].text()).toBe('KO');

        expect(avatars[3].text()).toBe('+2');
        expect(wrapper.text()).toContain('3/5');
        expect(wrapper.text()).toContain('1 pending');
        expect(wrapper.text()).toContain('1 rejected');
    });

    it('should not fetch the join for a project without nodes', async () => {
        const entity = createTestProject({ nodes: 0 });

        const { wrapper, coreClient } = mountClientVueComponent(FProjectNodeStack, { entity }, { core: {} });

        await flushPromises();

        expect(coreClient.requests).toHaveLength(0);
        expect(wrapper.text()).toContain('No nodes');
    });

    it('should say so when the join cannot be loaded', async () => {
        const entity = createTestProject({ nodes: 2 });

        const { wrapper } = mountClientVueComponent(
            FProjectNodeStack,
            { entity },
            { core: { 'GET /project-nodes': () => fakeResponse(500, { message: 'down' }) } },
        );

        await flushPromises();

        expect(wrapper.find('[data-node-avatar]').exists()).toBe(false);
        expect(wrapper.text()).toContain('unavailable');
        expect(wrapper.find('button').text()).toBe('retry');
    });

    it('should load the nodes again when it shows another project', async () => {
        const first = createTestProject({ nodes: 1 });
        const second = createTestProject({ nodes: 2 });
        const joins : Record<string, ReturnType<typeof createJoin>[]> = {
            [first.id]: [createJoin('aachen', ProjectNodeApprovalStatus.APPROVED)],
            [second.id]: [createJoin('bonn', null), createJoin('koeln', ProjectNodeApprovalStatus.APPROVED)],
        };

        const { wrapper, coreClient } = mountClientVueComponent(
            FProjectNodeStack,
            { entity: first },
            {
                core: {
                    'GET /project-nodes': ({ url }) => {
                        const data = Object.entries(joins)
                            .find(([id]) => url.includes(id))?.[1] ?? [];

                        return { data, meta: { total: data.length } };
                    },
                },
            },
        );

        await flushPromises();
        expect(wrapper.text()).toContain('1/1');

        await wrapper.setProps({ entity: second });
        await flushPromises();

        expect(coreClient.requests).toHaveLength(2);
        expect(coreClient.requests[1].url).toContain(second.id);
        expect(wrapper.findAll('[data-node-avatar]').map((avatar) => avatar.attributes('aria-label'))).toEqual([
            'bonn, pending',
            'koeln, approved',
        ]);
        expect(wrapper.text()).toContain('1/2');
    });
});
