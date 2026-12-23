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
} from 'vitest';
import { DataSource } from 'typeorm';
import type { IEntityRepository, ObjectLiteral } from 'repoly';
import type { Schema } from '@rapiq/core';
import { AnalysisNodeApprovalStatus } from '@privateaim/core-kit';
import { ProcessStatus } from '@privateaim/kit';
import { DataSourceOptionsBuilder } from '../../../../src/app/modules/database/index.ts';
import { AnalysisNodeRepositoryAdapter } from '../../../../src/app/modules/database/repositories/analysis-node/index.ts';
import { MasterImageGroupRepositoryAdapter } from '../../../../src/app/modules/database/repositories/master-image-group/index.ts';
import { ProjectNodeRepositoryAdapter } from '../../../../src/app/modules/database/repositories/project-node/index.ts';
import { decodeQuery } from '../../../../src/core/query/index.ts';
import { analysisNodeSchema } from '../../../../src/core/entities/analysis-node/schema.ts';
import { projectNodeSchema } from '../../../../src/core/entities/project-node/schema.ts';
import { masterImageGroupSchema } from '../../../../src/core/entities/master-image-group/schema.ts';
import {
    AnalysisNodeEntity,
    MasterImageGroupEntity,
    ProjectNodeEntity,
} from '../../../../src/adapters/database/entities/index.ts';

describe('core/query default field projection', () => {
    let dataSource: DataSource;

    beforeAll(async () => {
        const options = new DataSourceOptionsBuilder().buildWith({
            type: 'better-sqlite3',
            database: ':memory:',
        });

        dataSource = new DataSource(options);
        await dataSource.initialize();
        await dataSource.synchronize();
        await dataSource.query('PRAGMA foreign_keys = OFF');
    });

    afterAll(async () => {
        await dataSource.destroy();
    });

    // Seed one row, run the default-projection query, assert the seeded
    // scalar columns survive the projection (catches a mistyped/omitted
    // field name, which would drop the column or raise an SQL error).
    const expectRoundTrip = async <T extends ObjectLiteral>(
        repository: IEntityRepository<T>,
        schema: Schema<any>,
        seed: Partial<T>,
    ) => {
        await repository.save(repository.create(seed));

        const { data: [row] } = await repository.findMany(await decodeQuery({}, { schema }));

        for (const [key, value] of Object.entries(seed)) {
            expect(row[key], `${schema.name}.${key}`).toEqual(value);
        }
    };

    it('analysis-node projects all default fields', async () => {
        await expectRoundTrip(new AnalysisNodeRepositoryAdapter(dataSource.getRepository(AnalysisNodeEntity)), analysisNodeSchema, {
            analysisId: 'a-1',
            analysisRealmId: 'ar-1',
            nodeId: 'n-1',
            nodeRealmId: 'nr-1',
            approvalStatus: AnalysisNodeApprovalStatus.APPROVED,
            executionStatus: ProcessStatus.EXECUTING,
            comment: 'note',
            executionProgress: 42,
            artifactTag: 'tag',
            artifactDigest: 'sha256:abc',
        });
    });

    it('project-node projects all default fields', async () => {
        await expectRoundTrip(new ProjectNodeRepositoryAdapter(dataSource.getRepository(ProjectNodeEntity)), projectNodeSchema, {
            projectId: 'p-1',
            projectRealmId: 'pr-1',
            nodeId: 'n-2',
            nodeRealmId: 'nr-2',
            comment: 'note',
        });
    });

    it('master-image-group projects all default fields', async () => {
        await expectRoundTrip(new MasterImageGroupRepositoryAdapter(dataSource.getRepository(MasterImageGroupEntity)), masterImageGroupSchema, {
            name: 'group',
            path: 'data/group',
            virtualPath: 'python/group',
        });
    });
});
