/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { describe, expect, it } from 'vitest';
import { WakeupEventName } from '@privateaim/messenger-kit';
import { createAdminAccessToken } from '@privateaim/server-test-kit';
import { createTestApplication } from '../../../app/factory.ts';
import type { TestHTTPApplication } from '../../../app/http.ts';

/**
 * Far below the 30 s `startApplication` teardown bound and the 30 s long-poll
 * budget, so a teardown that waits for an open response fails here.
 */
const TEARDOWN_BUDGET_MS = 5_000;

async function teardownWithin(app: TestHTTPApplication, ms: number): Promise<boolean> {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<boolean>((resolve) => {
        timer = setTimeout(() => resolve(false), ms);
    });

    try {
        return await Promise.race([app.teardown().then(() => true), timeout]);
    } finally {
        clearTimeout(timer);
    }
}

async function drainMailbox(app: TestHTTPApplication): Promise<void> {
    for (;;) {
        const leftover = await app.client.message.pull({ limit: 100 });

        if (leftover.messages.length === 0) {
            return;
        }

        await app.client.message.ack({ ids: leftover.messages.map((m) => m.id) });
    }
}

describe('adapters/http shutdown', () => {
    it('should tear down while an SSE wakeup stream is open', async () => {
        const app = createTestApplication();

        await app.setup();

        const token = await createAdminAccessToken();
        const res = await fetch(`${app.baseURL}messages/stream`, {
            headers: {
                accept: 'text/event-stream',
                authorization: `Bearer ${token}`,
            },
        });

        expect(res.status).toBe(200);

        if (!res.body) {
            throw new Error('expected an SSE response body');
        }

        const reader = res.body.getReader();

        try {
            // the on-connect wakeup: the stream is open and held by the server
            const { value } = await reader.read();

            expect(new TextDecoder().decode(value)).toContain(WakeupEventName.MESSAGE_PENDING);

            await expect(teardownWithin(app, TEARDOWN_BUDGET_MS)).resolves.toBe(true);

            // the server ended the stream, so the client sees it close
            await expect(reader.read().then((r) => r.done).catch(() => true)).resolves.toBe(true);
        } finally {
            await reader.cancel().catch(() => undefined);
        }
    }, TEARDOWN_BUDGET_MS * 3);

    it('should tear down while a long-poll pull is parked', async () => {
        const app = createTestApplication();

        await app.setup();

        await drainMailbox(app);

        const token = await createAdminAccessToken();
        const controller = new AbortController();
        const parked = fetch(`${app.baseURL}messages?wait=30000`, {
            headers: { authorization: `Bearer ${token}` },
            signal: controller.signal,
        }).then(() => 'answered', () => 'closed');

        try {
            // give the request time to authenticate and park on the empty mailbox
            await new Promise((resolve) => {
                setTimeout(resolve, 1_000);
            });

            await expect(teardownWithin(app, TEARDOWN_BUDGET_MS)).resolves.toBe(true);
        } finally {
            controller.abort();
            await parked;
        }
    }, TEARDOWN_BUDGET_MS * 3);
});
