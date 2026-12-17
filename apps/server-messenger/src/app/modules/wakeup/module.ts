/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { IContainer } from 'eldin';
import type { IModule } from 'orkos';
import { LoggerInjectionKey, RedisClientInjectionKey } from '@privateaim/server-kit';
import { MemoryMessageWakeup } from '../../../core/services/wakeup/index.ts';
import type { IMessageWakeup } from '../../../core/services/wakeup/index.ts';
import { RedisMessageWakeup } from './redis.ts';
import { WakeupInjectionKey } from './constants.ts';

/**
 * Wires the message wakeup. Picks the redis pub/sub transport when redis is
 * available (cross-instance), otherwise an in-process fallback.
 */
export class WakeupModule implements IModule {
    readonly name = 'wakeup';

    // `redis` is optional (absent in tests / single-node), but when present it MUST be set up
    // first so the cross-instance transport is chosen — declaring it keeps the topo sort from
    // silently degrading to the in-memory wakeup if the builder order changes.
    readonly dependencies = ['config', { name: 'redis', optional: true }];

    private wakeup: RedisMessageWakeup | undefined;

    async setup(container: IContainer): Promise<void> {
        const loggerResult = container.tryResolve(LoggerInjectionKey);
        const logger = loggerResult.success ? loggerResult.data : undefined;

        const redisResult = container.tryResolve(RedisClientInjectionKey);

        let wakeup: IMessageWakeup;

        if (redisResult.success) {
            const redis = new RedisMessageWakeup({
                publishClient: redisResult.data,
                subscribeClient: redisResult.data.duplicate(),
                logger,
            });

            try {
                await redis.start();
                this.wakeup = redis;
                wakeup = redis;
            } catch (error) {
                // redis is configured but unreachable: don't abort setup over a best-effort
                // optimization — close the half-started subscribe connection and degrade to
                // the in-memory wakeup (pull/long-poll still deliver, just not cross-instance).
                await redis.stop().catch(() => undefined);
                wakeup = new MemoryMessageWakeup();
                logger?.warn(`Message wakeup redis start failed (${(error as Error).message}) — falling back to in-memory; cross-instance long-poll/SSE wakeup disabled`);
            }
        } else {
            wakeup = new MemoryMessageWakeup();
            logger?.warn('Message wakeup running in-memory — cross-instance long-poll/SSE wakeup disabled (no redis)');
        }

        container.register(WakeupInjectionKey, { useValue: wakeup });
    }

    async teardown(): Promise<void> {
        if (!this.wakeup) {
            return;
        }

        await this.wakeup.stop();
        this.wakeup = undefined;
    }
}
