/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { App, defineCoreHandler } from 'routup';
import { describe, expect, it } from 'vitest';
import { mountCorsMiddleware } from '../../../src/middlewares/index.ts';

function createApp() {
    const app = new App();

    mountCorsMiddleware(app);
    app.get('/', defineCoreHandler(() => ({ ok: true })));

    return app;
}

function readVary(response: Response): string[] {
    return (response.headers.get('vary') ?? '')
        .split(',')
        .map((value) => value.trim().toLowerCase())
        .filter(Boolean);
}

// A shared cache must not hand an origin-less answer (no
// Access-Control-Allow-Origin) to a browser request, so both vary on origin.
describe('mountCorsMiddleware', () => {
    it('reflects the origin and varies on it for a request with an origin', async () => {
        const response = await createApp().fetch(new Request('http://hub.test/', { headers: { origin: 'https://ui.test' } }));

        expect(response.status).toEqual(200);
        expect(response.headers.get('access-control-allow-origin')).toEqual('https://ui.test');
        expect(response.headers.get('access-control-allow-credentials')).toEqual('true');
        expect(readVary(response)).toContain('origin');
    });

    it('varies on the origin without reflecting one for a request without an origin', async () => {
        const response = await createApp().fetch(new Request('http://hub.test/'));

        expect(response.status).toEqual(200);
        expect(response.headers.get('access-control-allow-origin')).toBeNull();
        expect(readVary(response)).toContain('origin');
    });

    it('reflects the origin and varies on it for a preflight request', async () => {
        const response = await createApp().fetch(new Request('http://hub.test/', {
            method: 'OPTIONS',
            headers: {
                origin: 'https://ui.test',
                'access-control-request-method': 'POST',
            },
        }));

        expect(response.headers.get('access-control-allow-origin')).toEqual('https://ui.test');
        expect(readVary(response)).toContain('origin');
    });
});
