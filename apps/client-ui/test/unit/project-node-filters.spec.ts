/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { and } from '@rapiq/core';
import { describe, expect, it } from 'vitest';
import { createFakeClient } from '@privateaim/core-http-kit/testing';
import { buildProjectNodeFilters } from '../../composables/entities/project-node/filters';
import type { ProjectNodeFilterValues } from '../../composables/entities/project-node/types';

async function describeFilters(values: ProjectNodeFilterValues) {
    const client = createFakeClient();

    await client.projectNode.getMany({ filters: and(...buildProjectNodeFilters(values)) });

    return decodeURIComponent(client.requests[0]!.url);
}

describe('buildProjectNodeFilters', () => {
    it('should have no condition for an empty panel', () => {
        expect(buildProjectNodeFilters({})).toEqual([]);
        expect(buildProjectNodeFilters({
            q: '', 
            status: '', 
            type: '', 
        })).toEqual([]);
    });

    it('should ignore values the panel does not offer', () => {
        expect(buildProjectNodeFilters({ status: 'unknown', type: 'unknown' })).toEqual([]);
    });

    it('should search the name of the node', async () => {
        expect(await describeFilters({ q: 'bonn' })).toMatch(/node\.name.*bonn/);
    });

    it('should filter by the decision, where pending is none', async () => {
        expect(await describeFilters({ status: 'approved' })).toMatch(/approvalStatus.*approved/);
        expect(await describeFilters({ status: 'pending' })).toMatch(/approvalStatus.*null/);
    });

    it('should filter by the type of the node', async () => {
        expect(await describeFilters({ type: 'aggregator' })).toMatch(/node\.type.*aggregator/);
    });
});
