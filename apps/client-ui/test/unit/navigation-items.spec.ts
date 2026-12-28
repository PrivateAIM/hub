/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

// @vitest-environment happy-dom

import type { HydrationStore } from '@authup/client-web-kit';
import { provideHydrationStore } from '@authup/client-web-kit';
import type { NavigationItem } from '@vuecs/navigation';
import installNavigation, { VCNavItems } from '@vuecs/navigation';
import {
    afterEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import {
    createSSRApp,
    defineComponent,
    h,
    nextTick,
    ref,
    useId,
} from 'vue';
import { renderToString } from 'vue/server-renderer';
import { useNavigationItems } from '../../composables/navigation-items';

const KEY = 'flame:navigation:test';

function createStore(entries: Record<string, unknown> = {}) {
    const store: HydrationStore = {
        get: <T>(key: string) => entries[key] as T | undefined,
        set: (key, value) => {
            entries[key] = value;
        },
        delete: (key) => {
            delete entries[key];
        },
    };

    return { entries, store };
}

function createApp(
    store: HydrationStore,
    resolve: () => Promise<NavigationItem[]>,
    watch: (() => unknown)[] = [],
) {
    // stands for the content below the navigation, whose ids must not shift
    const child = defineComponent({
        setup() {
            const id = useId();

            return () => h('p', { id });
        },
    });

    const app = createSSRApp(defineComponent({
        setup() {
            const items = useNavigationItems({
                key: KEY,
                resolve,
                watch,
            });

            return () => h('nav', [h(VCNavItems, { data: items.value }), h(child)]);
        },
    }));

    app.use(installNavigation);
    provideHydrationStore(store, app);

    return app;
}

/** Vue and the composable tell the server by the missing `window`. */
async function renderOnServer(...args: Parameters<typeof createApp>) {
    vi.stubGlobal('window', undefined);

    try {
        return await renderToString(createApp(...args));
    } finally {
        vi.unstubAllGlobals();
    }
}

async function settle() {
    for (let i = 0; i < 5; i++) {
        await nextTick();
    }
}

describe('useNavigationItems', () => {
    afterEach(() => {
        vi.restoreAllMocks();
        document.body.innerHTML = '';
    });

    it('should render the resolved items on the server', async () => {
        const { store, entries } = createStore();
        const html = await renderOnServer(store, async () => [{ name: 'Nodes', url: '/admin/nodes' }]);

        expect(html).toContain('Nodes');
        expect(entries[KEY]).toEqual([{ name: 'Nodes', url: '/admin/nodes' }]);
    });

    it('should hydrate the server markup without a mismatch', async () => {
        const { store, entries } = createStore();
        const resolve = async () => [{ name: 'Nodes', url: '/admin/nodes' }];
        const html = await renderOnServer(store, resolve);

        const logs: unknown[] = [];

        vi.spyOn(console, 'warn').mockImplementation((message) => {
            logs.push(message);
        });
        vi.spyOn(console, 'error').mockImplementation((message) => {
            logs.push(message);
        });

        const root = document.createElement('div');

        root.innerHTML = html;
        document.body.append(root);

        const app = createApp(store, resolve);

        app.mount(root);

        // the first render, before any resolver could have settled
        expect(root.textContent).toContain('Nodes');
        expect(logs.filter((message) => `${message}`.includes('ydration'))).toEqual([]);

        // one-shot: a later mount must not replay the first session's items
        expect(entries[KEY]).toBeUndefined();

        await settle();
        app.unmount();
    });

    it('should resolve again when a watched source changes, latest wins', async () => {
        const { store } = createStore();
        const section = ref('slow');
        const pending = new Map<string, (items: NavigationItem[]) => void>();

        const root = document.createElement('div');
        const app = createApp(
            store,
            () => new Promise((resolve) => {
                pending.set(section.value, resolve);
            }),
            [() => section.value],
        );

        app.mount(root);

        section.value = 'fast';
        await settle();

        pending.get('fast')?.([{ name: 'Fast' }]);
        await settle();
        pending.get('slow')?.([{ name: 'Slow' }]);
        await settle();

        expect(root.textContent).toContain('Fast');
        expect(root.textContent).not.toContain('Slow');

        app.unmount();
    });
});
