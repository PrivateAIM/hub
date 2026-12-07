/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import type { IComponent } from 'hubwire';
import { createAnalysisTempSweepComponent } from '../../../../../src/app/components/analysis-temp-sweep/index.ts';
import type { AnalysisTempSweepResult } from '../../../../../src/core/services/analysis-temp-sweeper/index.ts';
import { FakeLogger } from '../../aggregators/fake-logger.ts';

class FakeSweeper {
    calls: (Date | undefined)[] = [];

    result: AnalysisTempSweepResult = {
        cleared: [],
        stopped: [],
        pending: [],
        failed: [],
    };

    /** Runs inside sweep(), to observe the lock around it. */
    onSweep: (() => void) | undefined;

    async sweep(now?: Date): Promise<AnalysisTempSweepResult> {
        this.calls.push(now);
        this.onSweep?.();

        return this.result;
    }
}

function createFakeLock() {
    const lock = {
        calls: 0,
        held: false,
        async run<T>(fn: () => Promise<T>): Promise<T> {
            lock.calls++;
            lock.held = true;

            try {
                return await fn();
            } finally {
                lock.held = false;
            }
        },
    };

    return lock;
}

// Every second, so a fake-timer advance triggers a pass.
const SCHEDULE = '* * * * * *';

describe('createAnalysisTempSweepComponent', () => {
    let component: IComponent | undefined;

    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(async () => {
        // stop() unschedules the cron task, which would otherwise keep the worker alive.
        await component?.stop();
        component = undefined;
        vi.useRealTimers();
    });

    it('should not run at start', async () => {
        const sweeper = new FakeSweeper();
        const lock = createFakeLock();

        component = createAnalysisTempSweepComponent({
            sweeper,
            schedule: SCHEDULE,
            lock: (fn) => lock.run(fn),
        });
        await component.start();

        expect(sweeper.calls).toHaveLength(0);
        expect(lock.calls).toBe(0);
    });

    it('should sweep inside the lock on schedule', async () => {
        const sweeper = new FakeSweeper();
        const lock = createFakeLock();
        const heldDuringSweep: boolean[] = [];

        sweeper.onSweep = () => {
            heldDuringSweep.push(lock.held);
        };
        component = createAnalysisTempSweepComponent({
            sweeper,
            schedule: SCHEDULE,
            lock: (fn) => lock.run(fn),
        });
        await component.start();
        await vi.advanceTimersByTimeAsync(1_000);

        expect(lock.calls).toBe(1);
        expect(sweeper.calls).toHaveLength(1);
        expect(sweeper.calls[0]).toBeInstanceOf(Date);
        expect(heldDuringSweep).toEqual([true]);
        expect(component.status().lastSuccessAt).toBeTypeOf('number');
    });

    it('should throw after logging when an analysis failed', async () => {
        const sweeper = new FakeSweeper();
        const logger = new FakeLogger();

        sweeper.result = {
            cleared: ['a'],
            stopped: [],
            pending: ['c'],
            failed: ['b'],
        };
        component = createAnalysisTempSweepComponent({
            sweeper,
            schedule: SCHEDULE,
            lock: (fn) => fn(),
            logger,
        });
        await component.start();
        await vi.advanceTimersByTimeAsync(1_000);

        expect(sweeper.calls).toHaveLength(1);
        expect(component.status().lastSuccessAt).toBeUndefined();
        expect(component.status().lastErrorAt).toBeTypeOf('number');

        const errors = logger.entries.filter((entry) => entry.level === 'error');

        expect(errors).toHaveLength(1);
        expect(errors[0].message).toContain('1 pending');
    });
});
