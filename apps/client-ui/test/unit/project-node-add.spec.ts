/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { createFakeClient, fakeResponse } from '@privateaim/core-http-kit/testing';
import { describe, expect, it } from 'vitest';
import { useProjectNodeAdd } from '../../composables/project-node-add';

type Payload = { projectId: string, nodeId: string };

/** A server that refuses the nodes in `refused` and answers after a moment. */
function createSuite(refused: string[] = []) {
    const log: string[] = [];

    const client = createFakeClient({
        handlers: {
            'POST /project-nodes': async (request) => {
                const { nodeId, projectId } = request.body as Payload;

                log.push(`start ${nodeId}`);

                await new Promise((resolve) => {
                    setTimeout(resolve, 5);
                });

                log.push(`end ${nodeId}`);

                if (refused.includes(nodeId)) {
                    return fakeResponse(400, { message: `${nodeId} is refused` });
                }

                return {
                    data: {
                        id: `${projectId}-${nodeId}`, 
                        projectId, 
                        nodeId, 
                    },
                    meta: {}, 
                };
            },
        },
    });

    return {
        add: useProjectNodeAdd({ client, projectId: 'p1' }),
        client,
        log,
        refused,
    };
}

describe('useProjectNodeAdd', () => {
    it('should add the selected nodes one after another', async () => {
        const {
            add, 
            client, 
            log, 
        } = createSuite();

        add.toggle('n1');
        add.toggle('n2');
        add.toggle('n3');
        add.toggle('n2');

        await expect(add.submit()).resolves.toBe(true);

        expect(log).toEqual(['start n1', 'end n1', 'start n3', 'end n3']);
        expect(client.requests.map((request) => request.body)).toEqual([
            { projectId: 'p1', nodeId: 'n1' },
            { projectId: 'p1', nodeId: 'n3' },
        ]);
        expect(add.selected.value).toEqual([]);
        expect(add.failed.value).toEqual([]);
    });

    it('should keep a failed node selected, name the reason and add the others', async () => {
        const { add, client } = createSuite(['n2']);

        add.toggle('n1');
        add.toggle('n2');
        add.toggle('n3');

        await expect(add.submit()).resolves.toBe(false);

        expect(client.requests).toHaveLength(3);
        expect(add.selected.value).toEqual(['n2']);
        expect(add.failed.value).toEqual([{ nodeId: 'n2', message: 'n2 is refused' }]);
        expect(add.busy.value).toBe(false);
    });

    it('should try only the failed node again', async () => {
        const {
            add, 
            client, 
            refused, 
        } = createSuite(['n2']);

        add.toggle('n1');
        add.toggle('n2');
        await add.submit();

        refused.length = 0;
        client.requests.length = 0;

        await expect(add.submit()).resolves.toBe(true);

        expect(client.requests.map((request) => request.body)).toEqual([{ projectId: 'p1', nodeId: 'n2' }]);
        expect(add.failed.value).toEqual([]);
    });

    it('should forget the failure of a node that is no longer selected', async () => {
        const { add } = createSuite(['n1', 'n2']);

        add.toggle('n1');
        add.toggle('n2');
        await add.submit();
        add.toggle('n1');

        expect(add.selected.value).toEqual(['n2']);
        expect(add.failed.value.map((el) => el.nodeId)).toEqual(['n2']);
    });

    it('should ignore a second submit and a changed selection while it is busy', async () => {
        const { add, client } = createSuite();

        add.toggle('n1');

        const first = add.submit();

        expect(add.busy.value).toBe(true);

        add.toggle('n2');
        await expect(add.submit()).resolves.toBe(false);
        await expect(first).resolves.toBe(true);

        expect(client.requests).toHaveLength(1);
        expect(add.selected.value).toEqual([]);
    });
});
