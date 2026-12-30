/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { gte } from '@rapiq/core';
import { describe, expect, it } from 'vitest';
import { createFakeClient, matchRoute } from '../../src/testing';
import type { FakeRequest } from '../../src/testing';

const EMPTY_REQUEST : FakeRequest = {
    method: 'GET',
    url: '/',
    params: {},
    headers: {},
};

describe('matchRoute', () => {
    it('should capture :param segments', () => {
        const match = matchRoute('GET', '/projects/abc/nodes/xyz', { 'GET /projects/:projectId/nodes/:nodeId': () => 'hit' });

        expect(match.params).toEqual({ projectId: 'abc', nodeId: 'xyz' });
    });

    it('should discriminate on method, case-insensitively', () => {
        const handlers = { 'delete /projects/:id': () => 'del' };

        expect(matchRoute('DELETE', '/projects/abc', handlers)).not.toBeNull();
        expect(matchRoute('GET', '/projects/abc', handlers)).toBeNull();
    });

    it('should ignore the query string and normalize absolute urls', () => {
        const handlers = { 'GET /projects': () => 'hit' };

        expect(matchRoute('GET', '/projects?filter[name]=a', handlers)).not.toBeNull();
        expect(matchRoute('GET', 'http://fake.test/projects?limit=5', handlers)).not.toBeNull();
    });

    it('should require an equal segment count', () => {
        expect(matchRoute('GET', '/projects/abc/extra', { 'GET /projects/:id': () => 'hit' })).toBeNull();
    });

    it('should let a specific pattern beat a PRECEDING catch-all', () => {
        const match = matchRoute('GET', '/projects', {
            '*': () => 'catch-all',
            'GET /projects': () => 'specific',
        });

        expect(match.handler(EMPTY_REQUEST)).toBe('specific');
    });

    it('should fall back to the catch-all when nothing specific matches', () => {
        const match = matchRoute('GET', '/unknown', { '*': () => 'catch-all' });

        expect(match.handler(EMPTY_REQUEST)).toBe('catch-all');
    });

    it('should skip a key without a space separator', () => {
        expect(matchRoute('GET', '/projects', { '/projects': () => 'hit' })).toBeNull();
    });
});

describe('FakeClient', () => {
    it.each([
        ['analysis', 'analyses'],
        ['node', 'nodes'],
        ['project', 'projects'],
        ['analysisNode', 'analysis-nodes'],
        ['projectNode', 'project-nodes'],
        ['nodeComponent', 'node-components'],
    ] as const)('should read the statistics of the %s api', async (name, path) => {
        const client = createFakeClient({ handlers: { [`GET /${path}/@stats`]: () => ({ data: [{ createdAt: '2026-03-02T00:00:00.000Z', count: 1 }], meta: { total: 1 } }) } });

        const { data } = await client[name].getStats({
            filters: gte('createdAt', '2026-03-01T00:00:00.000Z'),
            groups: [{ name: 'bucket', params: ['createdAt', 'day'] }],
            aggregates: ['count'],
        });

        expect(data).toEqual([{ createdAt: '2026-03-02T00:00:00.000Z', count: 1 }]);

        const url = decodeURIComponent(client.requests[0].url);

        expect(url).toContain('group=bucket(createdAt,day)');
        expect(url).toContain('aggregate=count');
        expect(url).toContain('gte(createdAt,');
    });

    it('should post a storage token mint to the analysis and return the flat body', async () => {
        const client = createFakeClient({ handlers: { 'POST /analyses/:id/storage/token': () => ({ token: 't', expiresAt: '2026-01-01T00:00:00.000Z' }) } });

        const result = await client.analysis.createStorageToken('a1', { cap: ['bucket:b1:read'], lifetime: 60 });

        expect(result).toEqual({ token: 't', expiresAt: '2026-01-01T00:00:00.000Z' });
        expect(client.requests[0]).toMatchObject({
            method: 'POST',
            url: expect.stringContaining('analyses/a1/storage/token'),
            params: { id: 'a1' },
            body: { cap: ['bucket:b1:read'], lifetime: 60 },
        });
    });

    it('should serve the events of an analysis', async () => {
        const event = {
            id: 'e1',
            scope: 'entity',
            name: 'updated',
            refType: 'analysisNode',
            refId: 'an1',
            actorType: 'user',
            actorName: 'admin',
            data: { diff: { approvalStatus: { next: 'approved', previous: null } } },
            createdAt: '2026-01-01T00:00:00.000Z',
        };
        const client = createFakeClient({ handlers: { 'GET /analyses/:id/events': () => ({ data: [event], meta: { total: 1 } }) } });

        const response = await client.analysis.getEvents('a1', { sorts: { createdAt: 'ASC' }, pagination: { limit: 10 } });

        expect(response).toEqual({ data: [event], meta: { total: 1 } });
        expect(client.requests[0]).toMatchObject({
            method: 'GET',
            url: expect.stringContaining('analyses/a1/events'),
            params: { id: 'a1' },
        });
        expect(decodeURIComponent(client.requests[0].url)).toContain('createdAt');
    });
});
