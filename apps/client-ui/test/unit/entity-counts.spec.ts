/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { FakeHandler } from '@privateaim/core-http-kit/testing';
import { createFakeClient, fakeResponse } from '@privateaim/core-http-kit/testing';
import { describe, expect, it } from 'vitest';
import { effectScope } from 'vue';
import { useEntityCounts } from '../../composables/entity-counts';

function createSuite(handlers: { analyses?: FakeHandler, nodes?: FakeHandler } = {}) {
    const client = createFakeClient({
        handlers: {
            'GET /analyses': handlers.analyses ?? (() => ({ data: [], meta: { total: 14 } })),
            'GET /project-nodes': handlers.nodes ?? (() => ({ data: [], meta: { total: 4 } })),
        },
    });

    const errors: unknown[] = [];
    const scope = { projectId: 'a' };

    const output = useEntityCounts({
        queries: () => {
            const { projectId } = scope;

            return {
                analyses: (page) => client.analysis.getMany({ filters: { projectId }, ...page }),
                nodes: (page) => client.projectNode.getMany({ filters: { projectId }, ...page }),
            };
        },
        scope: () => scope.projectId,
        onError: (error) => {
            errors.push(error);
        },
    });

    return {
        ...output,
        client,
        errors,
        scope,
    };
}

describe('useEntityCounts', () => {
    it('should read the total of a one-row page per key', async () => {
        const {
            busy,
            client,
            counts,
            load,
        } = createSuite();

        expect(counts.value).toEqual({});

        const promise = load();

        expect(busy.value).toBe(true);

        await promise;

        expect(busy.value).toBe(false);
        expect(counts.value).toEqual({ analyses: 14, nodes: 4 });
        expect(client.requests).toHaveLength(2);

        for (const request of client.requests) {
            const { searchParams } = new URL(request.url, 'http://fake.test');

            expect(searchParams.get('page[limit]')).toBe('1');
        }
    });

    it('should keep the other counts when one fails', async () => {
        const {
            counts,
            errors,
            load,
        } = createSuite({ analyses: () => fakeResponse(500, { message: 'broken' }) });

        await load();

        expect(counts.value.analyses).toBeUndefined();
        expect(counts.value.nodes).toBe(4);
        expect(errors).toHaveLength(1);
    });

    it('should report several failures of one load once', async () => {
        const {
            busy,
            errors,
            load,
        } = createSuite({
            analyses: () => fakeResponse(500),
            nodes: () => fakeResponse(500),
        });

        await load();

        expect(errors).toHaveLength(1);
        expect(busy.value).toBe(false);
    });

    it('should not report a count that may not be read', async () => {
        const {
            counts,
            errors,
            load,
        } = createSuite({ analyses: () => fakeResponse(403) });

        await load();

        expect(counts.value.analyses).toBeUndefined();
        expect(counts.value.nodes).toBe(4);
        expect(errors).toEqual([]);
    });

    it('should keep the last number of the same scope when a refresh fails', async () => {
        let status: number | undefined;
        const {
            counts,
            errors,
            load,
        } = createSuite({ analyses: () => (status ? fakeResponse(status) : { data: [], meta: { total: 14 } }) });

        await load();

        status = 500;
        await load();
        expect(counts.value).toEqual({ analyses: 14, nodes: 4 });
        expect(errors).toHaveLength(1);

        // no longer readable
        status = 403;
        await load();
        expect(counts.value.analyses).toBeUndefined();
    });

    it('should clear the numbers of the old scope at the next load', async () => {
        const {
            counts,
            load,
            scope,
        } = createSuite({ analyses: ({ url }) => (decodeURIComponent(url).includes("'b'") ? fakeResponse(500) : { data: [], meta: { total: 14 } }) });

        await load();

        scope.projectId = 'b';

        const promise = load();

        expect(counts.value).toEqual({});

        await promise;
        expect(counts.value.analyses).toBeUndefined();
        expect(counts.value.nodes).toBe(4);
    });

    it('should report a lasting failure once, and again after a recovery or in another scope', async () => {
        let failing = true;
        const {
            errors,
            load,
            scope,
        } = createSuite({ analyses: () => (failing ? fakeResponse(500) : { data: [], meta: { total: 14 } }) });

        await load();
        await load();
        expect(errors).toHaveLength(1);

        failing = false;
        await load();
        failing = true;
        await load();
        expect(errors).toHaveLength(2);

        scope.projectId = 'b';
        await load();
        expect(errors).toHaveLength(3);
    });

    it('should drop answers and errors once its scope is disposed', async () => {
        const pending: (() => void)[] = [];
        const scope = effectScope();
        const suite = scope.run(() => createSuite({
            analyses: () => new Promise((resolve) => {
                pending.push(() => resolve(fakeResponse(500)));
            }),
        }))!;

        const promise = suite.load();

        await Promise.resolve();
        scope.stop();

        while (pending.length === 0) {
            await new Promise((resolve) => {
                setTimeout(resolve, 0);
            });
        }

        pending[0]!();
        await promise;

        expect(suite.errors).toEqual([]);
        expect(suite.counts.value).toEqual({});

        const { length } = suite.client.requests;

        await suite.load();
        expect(suite.client.requests).toHaveLength(length);
    });

    it('should drop a late answer of an older scope', async () => {
        const pending: (() => void)[] = [];
        const {
            busy,
            counts,
            errors,
            load,
            scope,
        } = createSuite({
            analyses: ({ url }) => {
                if (decodeURIComponent(url).includes("'b'")) {
                    return { data: [], meta: { total: 2 } };
                }

                return new Promise((resolve) => {
                    pending.push(() => resolve({ data: [], meta: { total: 14 } }));
                });
            },
        });

        const first = load();

        scope.projectId = 'b';

        const second = load();

        await second;
        expect(counts.value.analyses).toBe(2);
        expect(busy.value).toBe(false);
        expect(pending).toHaveLength(1);

        pending.forEach((resolve) => resolve());
        await first;

        expect(counts.value.analyses).toBe(2);
        expect(errors).toEqual([]);
    });

    it('should read every count again on the next load', async () => {
        let total = 14;
        const {
            client,
            counts,
            load,
        } = createSuite({ analyses: () => ({ data: [], meta: { total } }) });

        await load();
        total = 13;
        await load();

        expect(counts.value).toEqual({ analyses: 13, nodes: 4 });
        expect(client.requests).toHaveLength(4);
    });
});
