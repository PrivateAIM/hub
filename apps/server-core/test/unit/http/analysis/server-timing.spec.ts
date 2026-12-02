/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { createAdminAccessToken } from '@privateaim/server-test-kit';
import {
    afterAll,
    beforeAll,
    describe,
    expect,
    it,
} from 'vitest';
import type { Analysis } from '@privateaim/core-kit';
import { HTTPInjectionKey } from '../../../../src/app/modules/http/index.ts';
import { createTestApplication } from '../../../app';
import { createTestProject } from '../../../utils/domains/index.ts';

/**
 * The Server-Timing entries of a response, e.g. `['analysisRead;dur=1.2']`.
 */
function readServerTiming(response: Response): string[] {
    return (response.headers.get('server-timing') ?? '')
        .split(',')
        .map((value) => value.trim())
        .filter(Boolean);
}

describe('analysis read server timing', () => {
    const suite = createTestApplication();

    let baseURL: string;
    let authorization: string;
    let analysis: Analysis;

    beforeAll(async () => {
        await suite.setup();

        const { url } = suite.container.resolve(HTTPInjectionKey.Server);

        baseURL = url.replace('0.0.0.0', '127.0.0.1').replace(/\/+$/, '');
        authorization = `Bearer ${await createAdminAccessToken()}`;

        const { data: project } = await suite.client.project.create(createTestProject());
        const { data } = await suite.client.analysis.create({ projectId: project.id });

        analysis = data;
    });

    afterAll(async () => {
        await suite.teardown();
    });

    it('times the collection read under a fixed metric name', async () => {
        const response = await fetch(`${baseURL}/analyses`, { headers: { authorization } });

        expect(response.status).toEqual(200);
        expect(readServerTiming(response)).toEqual([expect.stringMatching(/^analysisReadMany;dur=\d+(\.\d+)?$/)]);

        const body = await response.json();

        expect(body.data.map((entity: Analysis) => entity.id)).toContain(analysis.id);
        expect(body.meta.total).toBeGreaterThanOrEqual(1);
        expect(body.meta.schema).toBeDefined();
    });

    it('times the record read under a fixed metric name', async () => {
        const response = await fetch(`${baseURL}/analyses/${analysis.id}`, { headers: { authorization } });

        expect(response.status).toEqual(200);
        expect(readServerTiming(response)).toEqual([expect.stringMatching(/^analysisRead;dur=\d+(\.\d+)?$/)]);

        const body = await response.json();

        expect(body.data.id).toEqual(analysis.id);
        expect(body.meta.schema).toBeDefined();
    });

    it('keeps a failed record read a failure', async () => {
        const response = await fetch(`${baseURL}/analyses/00000000-0000-4000-8000-000000000000`, { headers: { authorization } });

        expect(response.status).toEqual(404);
    });
});
