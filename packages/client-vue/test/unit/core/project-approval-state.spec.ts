/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { createFakeClient } from '@privateaim/core-http-kit/testing';
import { describe, expect, it } from 'vitest';
import type { ProjectApprovalState } from '../../../src/core';
import { buildProjectApprovalCondition } from '../../../src/core';

// the server renders them: apps/server-core/test/unit/http/project-approval-state.spec.ts
describe('core/project-approval-state', () => {
    it.each<[ProjectApprovalState, string]>([
        ['approved', "and(eq(projectNodes.approvalStatus,'approved'),not(eq(projectNodes.approvalStatus,'rejected')),not(eq(projectNodes.approvalStatus,null)))"],
        ['rejected', "eq(projectNodes.approvalStatus,'rejected')"],
        ['pending', "and(eq(projectNodes.approvalStatus,null),not(eq(projectNodes.approvalStatus,'rejected')))"],
    ])('should ask the server for the projects that are %s', async (state, filter) => {
        const client = createFakeClient();

        await client.project.getMany({ filters: buildProjectApprovalCondition(state) });

        expect(decodeURIComponent(client.requests[0]!.url)).toContain(`filter=${filter}`);
    });
});
