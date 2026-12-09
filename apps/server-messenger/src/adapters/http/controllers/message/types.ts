/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { IMessageService } from '../../../../core/entities/index.ts';
import type { IMessageWakeup } from '../../../../core/services/wakeup/index.ts';

export type MessageControllerContext = {
    service: IMessageService;
    wakeup: IMessageWakeup;
    /**
     * Aborted when the server starts shutting down: it ends open SSE streams
     * and parked long-polls, so the HTTP server's close() does not wait on them.
     */
    shutdownSignal?: AbortSignal;
};
