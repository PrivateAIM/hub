/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import {
    afterAll,
    beforeAll,
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import { HTTPInjectionKey } from '../../../../src/app/modules/http/index.ts';
import { createTestApplication } from '../../../app/factory.ts';

async function failing(response: Response): Promise<string[]> {
    const body = await response.json();

    return body.checks
        .filter((check: { ok: boolean }) => !check.ok)
        .map((check: { name: string }) => check.name);
}

describe('health endpoints', () => {
    const suite = createTestApplication();
    let baseURL: string;

    beforeAll(async () => {
        await suite.setup();

        const { url } = suite.container.resolve(HTTPInjectionKey.Server);

        baseURL = (url ?? '').replace('0.0.0.0', '127.0.0.1').replace(/\/+$/, '');
    });

    afterAll(async () => {
        vi.useRealTimers();
        await suite.teardown();
    });

    it('answers /livez and /readyz anonymously, even with an invalid token', async () => {
        for (const path of ['/livez', '/readyz']) {
            const response = await fetch(`${baseURL}${path}`, { headers: { authorization: 'Bearer invalid' } });

            expect(response.status).toBe(200);
            expect(response.headers.get('cache-control')).toBe('no-store');
            expect((await response.json()).healthy).toBe(true);
        }
    });

    it('keeps answering the status document on /', async () => {
        const response = await fetch(`${baseURL}/`);

        expect(response.status).toBe(200);
        expect(typeof (await response.json()).timestamp).toBe('number');
    });

    it('serves no Socket.IO endpoint', async () => {
        const response = await fetch(`${baseURL}/socket.io/?EIO=4&transport=polling`);

        expect(response.status).toBe(404);
    });

    it('turns unready, not dead, when the database stops answering', async () => {
        await suite.dataSource.destroy();

        // A database result is reused for one second.
        vi.setSystemTime(Date.now() + 1_100);

        const readiness = await fetch(`${baseURL}/readyz`);

        expect(readiness.status).toBe(503);
        expect(await failing(readiness)).toEqual(['database']);

        expect((await fetch(`${baseURL}/livez`)).status).toBe(200);
    });
});
