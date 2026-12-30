/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { ICoreClient } from '@privateaim/core-http-kit';
import type { Ref } from 'vue';
import type { DashboardAnalysisView, DashboardWindow } from '../../components/dashboard/types';

export type FailureReporter = {
    /** `key` stands for the read that failed. */
    failed: (key: unknown, error: unknown) => void,
    settled: (key: unknown) => void,
};

export type DashboardReadOptions<T> = {
    /**
     * `assertCurrent` throws once a later load took over: a read of several
     * pages calls it before each of them.
     */
    read: (realmId: string, assertCurrent: () => void) => Promise<T>,
    /** The realm of the user. Nothing is read without one. */
    realmId: Readonly<Ref<string | null | undefined>>,
    /** What else the value depends on, e.g. a time range. */
    scope?: () => string,
    reporter: FailureReporter,
};

export type DashboardRead<T> = {
    /** Undefined until it is known. */
    value: Ref<T | undefined>,
    busy: Ref<boolean>,
    /** Whether the last load failed, apart from a 403. */
    failed: Ref<boolean>,
    /** Whether the last answer was a 403. */
    forbidden: Ref<boolean>,
    load: () => Promise<void>,
};

export type DashboardStatsOptions = {
    client: Pick<ICoreClient, 'analysis' | 'analysisNode' | 'project' | 'projectNode'>,
    realmId: DashboardReadOptions<unknown>['realmId'],
    window: Readonly<Ref<DashboardWindow>>,
    listView: Readonly<Ref<DashboardAnalysisView>>,
    reporter: FailureReporter,
    now?: () => Date,
};

export type DashboardCard<K extends string> = {
    forbidden: boolean,
    total?: number,
    /** How many of them the selected time range added. */
    created?: number,
    /** Undefined while they are not known, also next to a known total. */
    values?: Record<K, number>,
};
