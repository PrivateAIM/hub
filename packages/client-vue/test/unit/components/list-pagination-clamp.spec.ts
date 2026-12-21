/*
 * Copyright (c) 2026.
 *  Author Peter Placzek (tada5hi)
 *  For the full copyright and license information,
 *  view the LICENSE file that was distributed with this source code.
 */

import { APagination } from '@authup/client-web-components';
import type { KeyValueStore, KeyValueStorePatch } from '@vuecs/core';
import { usePaginationState } from '@vuecs/pagination';
import type { PaginationState } from '@vuecs/pagination';
import { flushPromises } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { defineComponent, h, ref } from 'vue';
import FAnalyses from '../../../src/components/analysis/FAnalyses';
import { mountClientVueComponent } from '../../utils';

type Exposed = { load: (input: Record<string, any>) => Promise<void> };

type FooterProps = {
    busy: boolean,
    total: number,
    meta: Record<string, any>,
    data: { id: string }[],
    deleted: (item: { id: string }) => void,
};

function createMemoryStore(initial: Record<string, string>) : KeyValueStore {
    const values = ref<Record<string, string>>({ ...initial });

    return {
        values,
        set(patch: KeyValueStorePatch) {
            const next = { ...values.value };

            for (const [key, value] of Object.entries(patch)) {
                if (value === '' || value === null || typeof value === 'undefined') {
                    delete next[key];
                } else {
                    next[key] = value;
                }
            }

            values.value = next;
        },
    };
}

type PageResponse = {
    rows: { id: string }[], 
    total: number, 
    gate?: Promise<void> 
};

/**
 * The footer of the project analyses page: `<APagination>` with
 * `clamp-page`, fed the list's live `total`. A deletion lowers the slot's
 * `total` but not `meta.total`, so only the live total moves the page.
 */
function mountClampedList(options: {
    page: number, 
    responses: PageResponse[], 
    source: 'total' | 'meta' 
}) {
    let call = 0;
    const list = ref<Exposed | null>(null);
    const footer : { props?: FooterProps } = {};
    let state : PaginationState | undefined;

    const host = defineComponent({
        setup() {
            state = usePaginationState(createMemoryStore({ page: `${options.page}` }), { limit: 2 });

            return () => h(FAnalyses, {
                ref: list,
                loadOnSetup: false,
            }, {
                body: () => h('div'),
                footer: (props: FooterProps) => {
                    footer.props = props;

                    return h(APagination, {
                        busy: props.busy,
                        ...(options.source === 'total' ? { total: props.total } : { meta: props.meta }),
                        state,
                        clampPage: true,
                    });
                },
            });
        },
    });

    const mounted = mountClientVueComponent(host, {}, {
        core: {
            'GET /analyses': async () => {
                const response = options.responses[Math.min(call++, options.responses.length - 1)]!;

                await response.gate;

                return {
                    data: response.rows,
                    meta: {
                        total: response.total,
                        limit: 2,
                        offset: (options.page - 1) * 2,
                    },
                };
            },
        },
    });

    return {
        ...mounted,
        footer,
        list,
        page: () => state!.page.value,
    };
}

describe('project analyses pagination', () => {
    it('should move to the last page once a deletion empties the current one', async () => {
        const {
            list, 
            footer, 
            page, 
        } = mountClampedList({
            page: 2,
            responses: [{ rows: [{ id: 'c' }], total: 3 }],
            source: 'total',
        });

        await list.value!.load({ pagination: { limit: 2, offset: 2 } });
        await flushPromises();
        expect(page()).toBe(2);

        footer.props!.deleted({ id: 'c' });
        await flushPromises();

        expect(page()).toBe(1);
    });

    it('should keep the page with the stale meta total', async () => {
        const {
            list, 
            footer, 
            page, 
        } = mountClampedList({
            page: 2,
            responses: [{ rows: [{ id: 'c' }], total: 3 }],
            source: 'meta',
        });

        await list.value!.load({ pagination: { limit: 2, offset: 2 } });
        await flushPromises();

        footer.props!.deleted({ id: 'c' });
        await flushPromises();

        expect(page()).toBe(2);
    });

    it('should not correct the page for zero results', async () => {
        const { list, page } = mountClampedList({
            page: 2,
            responses: [{ rows: [], total: 0 }],
            source: 'total',
        });

        await list.value!.load({ pagination: { limit: 2, offset: 2 } });
        await flushPromises();

        expect(page()).toBe(2);
    });

    it('should wait for a running load before correcting the page', async () => {
        const { promise: gate, resolve: release } = Promise.withResolvers<void>();
        const {
            list, 
            footer, 
            page, 
        } = mountClampedList({
            page: 2,
            responses: [
                { rows: [{ id: 'c' }], total: 3 },
                {
                    rows: [], 
                    total: 2, 
                    gate, 
                },
            ],
            source: 'total',
        });

        await list.value!.load({ pagination: { limit: 2, offset: 2 } });
        await flushPromises();

        const pending = list.value!.load({ pagination: { limit: 2, offset: 2 } });

        // a deletion during the load lowers the total, but the page waits
        footer.props!.deleted({ id: 'c' });
        await new Promise((resolve) => {
            setTimeout(resolve, 0);
        });
        expect(footer.props!.busy).toBe(true);
        expect(page()).toBe(2);

        release();
        await pending;
        await flushPromises();

        expect(page()).toBe(1);
    });
});
