/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

// @vitest-environment happy-dom

import { injectStore } from '@authup/client-web-kit';
import { EntityDefaultEventName } from '@authup/core-kit';
import { createFakeClient } from '@privateaim/core-http-kit/testing';
import { DomainType } from '@privateaim/core-kit';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import type { Ref } from 'vue';
import { ref, unref } from 'vue';
import { useProjectRequests } from '../../composables/entities/project/requests';
import { mountComposable } from '../utils';

function mountSuite(realmId?: string | Ref<string>, enabled = ref(true), managedRealmId = 'r1') {
    let total = 2;

    const client = createFakeClient({ handlers: { 'GET /analysis-nodes': () => ({ data: [], meta: { total } }) } });

    const {
        app,
        emit,
        output: requests,
    } = mountComposable(client, () => {
        injectStore().setRealmManagement({ id: managedRealmId, name: managedRealmId });

        return useProjectRequests({
            projectId: 'p1',
            realmId: () => unref(realmId),
            enabled,
        });
    });

    return {
        app,
        client,
        emit: (event: `${EntityDefaultEventName}`, data: Record<string, unknown>) => emit(
            DomainType.ANALYSIS_NODE,
            event,
            {
                id: 'x', 
                nodeRealmId: 'r1', 
                ...data, 
            },
        ),
        requests,
        setTotal: (value: number) => {
            total = value;
        },
    };
}

describe('useProjectRequests', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('should count per decision once mounted', async () => {
        const { client, requests } = mountSuite('r1');

        await vi.advanceTimersByTimeAsync(10);

        expect(client.requests).toHaveLength(3);
        expect(requests.counts.value).toEqual({
            approved: 2, 
            pending: 2, 
            rejected: 2, 
        });
        expect(requests.revision.value).toBe(0);
    });

    it('should neither count nor listen before the user may open the requests', async () => {
        const enabled = ref(false);
        const {
            client, 
            emit, 
            requests, 
        } = mountSuite('r1', enabled);

        await vi.advanceTimersByTimeAsync(10);
        await requests.load();
        emit(EntityDefaultEventName.CREATED, {});
        await vi.advanceTimersByTimeAsync(6_000);

        expect(client.requests).toHaveLength(0);
        expect(requests.revision.value).toBe(0);

        enabled.value = true;
        await vi.advanceTimersByTimeAsync(10);

        expect(client.requests).toHaveLength(3);

        emit(EntityDefaultEventName.CREATED, {});
        await vi.advanceTimersByTimeAsync(6_000);

        expect(requests.revision.value).toBe(1);
    });

    it('should count again at once after a decision', async () => {
        const { requests, setTotal } = mountSuite('r1');

        await vi.advanceTimersByTimeAsync(10);
        setTotal(1);
        await requests.load();

        expect(requests.counts.value.pending).toBe(1);
        expect(requests.revision.value).toBe(0);
    });

    it('should refresh on a request to the realm only', async () => {
        const { emit, requests } = mountSuite('r1');

        await vi.advanceTimersByTimeAsync(10);

        emit(EntityDefaultEventName.CREATED, { nodeRealmId: 'r2' });
        await vi.advanceTimersByTimeAsync(6_000);
        expect(requests.revision.value).toBe(0);

        emit(EntityDefaultEventName.CREATED, { approvalStatus: null });
        await vi.advanceTimersByTimeAsync(6_000);
        expect(requests.revision.value).toBe(1);

        emit(EntityDefaultEventName.DELETED, {});
        await vi.advanceTimersByTimeAsync(6_000);
        expect(requests.revision.value).toBe(2);
    });

    it('should listen in the realm it counts, not in the managed one', async () => {
        const { emit, requests } = mountSuite('r1', ref(true), 'r2');

        await vi.advanceTimersByTimeAsync(10);
        emit(EntityDefaultEventName.CREATED, {});
        await vi.advanceTimersByTimeAsync(6_000);

        expect(requests.revision.value).toBe(1);
    });

    it('should notice a decision repeated after a change of the realm', async () => {
        const realmId = ref('r1');
        const { emit, requests } = mountSuite(realmId);

        await vi.advanceTimersByTimeAsync(10);
        emit(EntityDefaultEventName.UPDATED, { approvalStatus: 'approved' });
        await vi.advanceTimersByTimeAsync(6_000);
        expect(requests.revision.value).toBe(1);

        realmId.value = 'r2';
        await vi.advanceTimersByTimeAsync(10);
        realmId.value = 'r1';
        await vi.advanceTimersByTimeAsync(10);

        // it was withdrawn in between, which nobody heard
        emit(EntityDefaultEventName.UPDATED, { approvalStatus: 'approved' });
        await vi.advanceTimersByTimeAsync(6_000);
        expect(requests.revision.value).toBe(2);
    });

    it('should not refresh for the progress of a running execution', async () => {
        const { emit, requests } = mountSuite('r1');

        await vi.advanceTimersByTimeAsync(10);

        emit(EntityDefaultEventName.UPDATED, { approvalStatus: 'approved', executionProgress: 10 });
        await vi.advanceTimersByTimeAsync(6_000);
        expect(requests.revision.value).toBe(1);

        emit(EntityDefaultEventName.UPDATED, { approvalStatus: 'approved', executionProgress: 20 });
        await vi.advanceTimersByTimeAsync(6_000);
        expect(requests.revision.value).toBe(1);

        emit(EntityDefaultEventName.UPDATED, { approvalStatus: null, executionProgress: null });
        await vi.advanceTimersByTimeAsync(6_000);
        expect(requests.revision.value).toBe(2);
    });
});
