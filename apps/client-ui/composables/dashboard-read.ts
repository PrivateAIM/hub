/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { isClientErrorWithStatusCode } from 'hapic';
import {
    getCurrentScope,
    onBeforeUnmount,
    onMounted,
    onScopeDispose,
    ref,
    shallowRef,
    watch,
} from 'vue';
import type { DashboardRead, DashboardReadOptions, FailureReporter } from './types';

/**
 * One report for reads that fail together: the next one comes only after all
 * of them recovered.
 */
export function createFailureReporter(onError: (error: unknown) => void) : FailureReporter {
    const failing = new Set<unknown>();

    return {
        failed: (key, error) => {
            const isFirst = failing.size === 0;

            failing.add(key);

            if (isFirst) {
                onError(error);
            }
        },
        settled: (key) => {
            failing.delete(key);
        },
    };
}

/**
 * A read that belongs to a realm. Its value is gone the moment the realm (or
 * the `scope`) changes; the caller loads the next one. A failed refresh keeps
 * the last value, a 403 clears it.
 */
export function useDashboardRead<T>(options: DashboardReadOptions<T>) : DashboardRead<T> {
    const {
        read, 
        realmId, 
        reporter, 
    } = options;

    const value = shallowRef<T>();
    const busy = ref(false);
    const failed = ref(false);
    const forbidden = ref(false);
    const key = {};

    let disposed = false;

    // only the latest load may write
    let sequence = 0;

    const clear = () => {
        sequence++;
        value.value = undefined;
        busy.value = false;
        failed.value = false;
        forbidden.value = false;
        reporter.settled(key);
    };

    // sync: nothing may render the old value under the new realm
    watch([realmId, () => options.scope?.()], clear, { flush: 'sync' });

    const load = async () => {
        if (disposed || !realmId.value) {
            return;
        }

        sequence++;

        const current = sequence;

        busy.value = true;

        const assertCurrent = () => {
            if (current !== sequence) {
                throw new Error('A later load took over.');
            }
        };

        try {
            const next = await read(realmId.value, assertCurrent);

            if (current !== sequence) {
                return;
            }

            value.value = next;
            failed.value = false;
            forbidden.value = false;
            reporter.settled(key);
        } catch (e) {
            if (current !== sequence) {
                return;
            }

            if (isClientErrorWithStatusCode(e, 403)) {
                value.value = undefined;
                failed.value = false;
                forbidden.value = true;
                reporter.settled(key);
            } else {
                failed.value = true;
                reporter.failed(key, e);
            }
        }

        busy.value = false;
    };

    if (getCurrentScope()) {
        onScopeDispose(() => {
            disposed = true;
            sequence++;
        });
    }

    return {
        busy,
        failed,
        forbidden,
        load,
        value,
    };
}

/**
 * Loads once mounted, then again whenever the last load is older than the
 * interval, but only while the tab is visible.
 */
export function useVisibleRefresh(load: () => unknown, interval: number) {
    let timer : ReturnType<typeof setTimeout> | undefined;
    let loadedAt = 0;

    const schedule = () => {
        clearTimeout(timer);
        timer = undefined;

        if (document.visibilityState === 'hidden') {
            return;
        }

        const wait = loadedAt + interval - Date.now();

        if (wait <= 0) {
            run();

            return;
        }

        timer = setTimeout(schedule, wait);
    };

    const run = () => {
        loadedAt = Date.now();
        void load();
        schedule();
    };

    onMounted(() => {
        document.addEventListener('visibilitychange', schedule);
        run();
    });

    onBeforeUnmount(() => {
        document.removeEventListener('visibilitychange', schedule);
        clearTimeout(timer);
    });
}
