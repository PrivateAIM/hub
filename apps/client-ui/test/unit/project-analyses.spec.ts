/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

// @vitest-environment happy-dom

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
import { ref } from 'vue';
import { useProjectAnalyses } from '../../composables/entities/project/analyses';
import { mountComposable } from '../utils';

function mountSuite(options: { states?: boolean } = {}) {
    const client = createFakeClient({ handlers: { 'GET /analyses': () => ({ data: [], meta: { total: 14 } }) } });
    const stored = ref<number | undefined>();

    const {
        app,
        emit,
        output: analyses,
    } = mountComposable(client, () => {
        const output = useProjectAnalyses({
            projectId: 'p1',
            realmId: () => 'r1',
            stored: () => stored.value,
        });

        if (options.states !== false) {
            output.demandStates();
        }

        return output;
    });

    return {
        analyses,
        app,
        client,
        emit: (event: `${EntityDefaultEventName}`, projectId: string) => emit(
            DomainType.ANALYSIS,
            event,
            { id: 'not-in-any-list', projectId },
        ),
        stored,
    };
}

describe('useProjectAnalyses', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('should count once mounted', async () => {
        const {
            analyses,
            app,
            client,
        } = mountSuite();

        await vi.advanceTimersByTimeAsync(10);

        expect(client.requests).toHaveLength(4);
        expect(analyses.counts.value.analyses).toBe(14);
        expect(analyses.revision.value).toBe(0);

        app.unmount();
    });

    it('should count by state only for a page that shows it', async () => {
        const {
            analyses, 
            app, 
            client, 
        } = mountSuite({ states: false });

        await vi.advanceTimersByTimeAsync(10);

        expect(client.requests).toHaveLength(1);
        expect(analyses.counts.value).toEqual({ analyses: 14 });

        app.unmount();
    });

    it.each([
        EntityDefaultEventName.CREATED,
        EntityDefaultEventName.UPDATED,
        EntityDefaultEventName.DELETED,
    ])('should refresh on a "%s" event of the project, for an analysis in no list', async (event) => {
        const {
            analyses,
            app,
            client,
            emit,
        } = mountSuite();

        await vi.advanceTimersByTimeAsync(10);

        emit(event, 'p2');
        await vi.advanceTimersByTimeAsync(6_000);
        expect(client.requests).toHaveLength(4);

        // a burst is one refresh
        emit(event, 'p1');
        emit(event, 'p1');
        await vi.advanceTimersByTimeAsync(6_000);

        expect(client.requests).toHaveLength(8);
        expect(analyses.revision.value).toBe(1);

        app.unmount();
    });

    it('should refresh when the stored counter changes, not when the project is first read', async () => {
        const {
            app,
            client,
            stored,
        } = mountSuite();

        stored.value = 14;
        await vi.advanceTimersByTimeAsync(6_000);
        expect(client.requests).toHaveLength(4);

        stored.value = 13;
        await vi.advanceTimersByTimeAsync(6_000);
        expect(client.requests).toHaveLength(8);

        app.unmount();
    });

    it('should cancel a pending refresh on unmount', async () => {
        const {
            app,
            client,
            emit,
        } = mountSuite();

        await vi.advanceTimersByTimeAsync(10);
        emit(EntityDefaultEventName.UPDATED, 'p1');
        app.unmount();
        await vi.advanceTimersByTimeAsync(6_000);

        expect(client.requests).toHaveLength(4);
    });
});
